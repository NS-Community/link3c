# link3c 接口冒烟测试：登录、增删改、跳转、统计、导出
# 用法：pwsh -File scripts/smoke.ps1 -Base http://localhost:3100

param([string]$Base = "http://localhost:3100", [string]$Password = "link3c")

$ErrorActionPreference = "Stop"
$fails = 0

function Check($name, $ok, $extra = "") {
  if ($ok) { Write-Output "PASS  $name $extra" } else { Write-Output "FAIL  $name $extra"; $script:fails++ }
}

# 1. 未登录访问后台接口
try {
  $r = Invoke-WebRequest -Uri "$Base/api/admin" -Method POST -Body '{"op":"data.reset"}' -ContentType 'application/json' -SkipHttpErrorCheck -UseBasicParsing
  Check "未登录拦截" ($r.StatusCode -eq 401) "status=$($r.StatusCode)"
} catch { Check "未登录拦截" $false $_.Exception.Message }

# 2. 登录
$session = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$r = Invoke-WebRequest -Uri "$Base/api/auth" -Method POST -Body (@{ action = "login"; password = $Password } | ConvertTo-Json) -ContentType "application/json" -WebSession $session -SkipHttpErrorCheck -UseBasicParsing
Check "登录" ($r.StatusCode -eq 200) $r.Content

function Admin($op, $payload) {
  $body = @{ op = $op; payload = $payload } | ConvertTo-Json -Depth 5
  return Invoke-WebRequest -Uri "$Base/api/admin" -Method POST -Body $body -ContentType "application/json" -WebSession $session -SkipHttpErrorCheck -UseBasicParsing
}

function ExpectRedirect($url, $name) {
  $raw = curl.exe -s -o NUL -w "%{http_code}|%{redirect_url}" $url
  $parts = $raw -split "\|"
  $code = [int]$parts[0]
  $loc = $parts[1]
  Check $name ($code -eq 301 -or $code -eq 302) "status=$code location=$loc"
}

# 3. 新建 / 修改 / 排序 / 删除
$r = Admin "link.create" @{ title = "冒烟测试链接"; url = "example.com/smoke"; platform = "site"; hint = "临时" }
$id = ($r.Content | ConvertFrom-Json).id
Check "新建链接" ($r.StatusCode -eq 200 -and $id) "id=$id"

$r = Admin "link.toggle" @{ id = $id }
Check "停用链接" ($r.StatusCode -eq 200)

$r = Admin "link.move" @{ id = $id; direction = -1 }
Check "调整顺序" ($r.StatusCode -eq 200)

$r = Admin "link.delete" @{ id = $id }
Check "删除链接" ($r.StatusCode -eq 200)

# 4. 主页地址校验
$r = Admin "profile.update" @{ slug = "bad slug!" }
Check "非法短名被拒绝" ($r.StatusCode -eq 400) $r.Content

# 5. 主题校验
$r = Admin "theme.update" @{ accent = "moss"; tone = "warm"; radius = 99 }
Check "非法圆角被拒绝" ($r.StatusCode -eq 400) $r.Content

# 6. 短链
$r = Admin "short.create" @{ code = "smoke"; target = "https://example.com/smoke"; note = "冒烟" }
Check "创建短链" ($r.StatusCode -eq 200) $r.Content
ExpectRedirect "$Base/s/smoke" "短链跳转"
$shorts = (Invoke-WebRequest -Uri "$Base/api/export?format=json" -WebSession $session -UseBasicParsing).Content | ConvertFrom-Json
$shortId = ($shorts.shorts | Where-Object { $_.code -eq "smoke" } | Select-Object -First 1).id
$r = Admin "short.delete" @{ id = $shortId }
Check "删除短链" ($r.StatusCode -eq 200)

# 7. 链接点击跳转
ExpectRedirect "$Base/go/lk_video" "链接跳转计数"

# 8. 浏览统计
$r = Invoke-WebRequest -Uri "$Base/api/track" -Method POST -ContentType "application/json" -Body '{"type":"view","referrer":"https://www.bilibili.com/video/x","width":390}' -SkipHttpErrorCheck -UseBasicParsing
Check "浏览上报" ($r.StatusCode -eq 200)

# 9. 二维码
$r = Invoke-WebRequest -Uri "$Base/api/qr?text=$([uri]::EscapeDataString("$Base/jiangye"))" -SkipHttpErrorCheck -UseBasicParsing
Check "二维码 SVG" ($r.StatusCode -eq 200 -and $r.Headers["Content-Type"] -like "image/svg*")

# 10. 导出
$r = Invoke-WebRequest -Uri "$Base/api/export?format=csv" -WebSession $session -SkipHttpErrorCheck -UseBasicParsing
Check "CSV 导出" ($r.StatusCode -eq 200 -and $r.Content -like "*最新视频*")

# 11. 公开页
$r = Invoke-WebRequest -Uri "$Base/" -SkipHttpErrorCheck -UseBasicParsing
Check "主页可访问" ($r.StatusCode -eq 200)
$r = Invoke-WebRequest -Uri "$Base/jiangye" -SkipHttpErrorCheck -UseBasicParsing
Check "短名主页可访问" ($r.StatusCode -eq 200)
$r = Invoke-WebRequest -Uri "$Base/nobody-here" -SkipHttpErrorCheck -UseBasicParsing
Check "未知短名 404" ($r.StatusCode -eq 404)

Write-Output ""
Write-Output $(if ($fails -eq 0) { "全部通过" } else { "$fails 项失败" })
exit $fails
