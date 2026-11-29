# link3c 接口冒烟测试：注册、登录、增删改、跳转、统计、导出
# 用法：pwsh -File scripts/smoke.ps1 -Base http://localhost:3200

param([string]$Base = "http://localhost:3200", [string]$Password = "link3c")

$ErrorActionPreference = "Stop"
$fails = 0

function Check($name, $ok, $extra = "") {
  if ($ok) { Write-Output "PASS  $name $extra" } else { Write-Output "FAIL  $name $extra"; $script:fails++ }
}

# 1. 未登录访问用户接口
try {
  $r = Invoke-WebRequest -Uri "$Base/api/user" -Method POST -Body '{"op":"page.reset"}' -ContentType 'application/json' -SkipHttpErrorCheck -UseBasicParsing
  Check "未登录拦截" ($r.StatusCode -eq 401) "status=$($r.StatusCode)"
} catch { Check "未登录拦截" $false $_.Exception.Message }

# 2. 注册一个临时账号
$stamp = (Get-Date).ToString("HHmmss")
$slug = "smoke$stamp"
$session = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$r = Invoke-WebRequest -Uri "$Base/api/auth" -Method POST -ContentType "application/json" -WebSession $session -SkipHttpErrorCheck -UseBasicParsing `
  -Body (@{ action = "register"; slug = $slug; password = "smoke123"; name = "冒烟测试" } | ConvertTo-Json)
Check "注册账号" ($r.StatusCode -eq 200 -and ($r.Content | ConvertFrom-Json).slug -eq $slug) "$slug"

# 3. 重名注册被拒绝
$r2 = Invoke-WebRequest -Uri "$Base/api/auth" -Method POST -ContentType "application/json" -SkipHttpErrorCheck -UseBasicParsing `
  -Body (@{ action = "register"; slug = $slug; password = "smoke123" } | ConvertTo-Json)
Check "重名被拒绝" ($r2.StatusCode -eq 400) "status=$($r2.StatusCode)"

# 4. 后台可访问（会话隔离）
$r = Invoke-WebRequest -Uri "$Base/dashboard" -WebSession $session -SkipHttpErrorCheck -UseBasicParsing
Check "后台可访问" ($r.StatusCode -eq 200 -and $r.Content -like "*概览*") "status=$($r.StatusCode)"
$r = Invoke-WebRequest -Uri "$Base/dashboard" -SkipHttpErrorCheck -UseBasicParsing -MaximumRedirection 0 -ErrorAction SilentlyContinue
Check "未登录后台跳转登录" ($r.StatusCode -eq 307 -or $r.StatusCode -eq 302) "status=$($r.StatusCode)"

function User($op, $payload) {
  $body = @{ op = $op; payload = $payload } | ConvertTo-Json -Depth 5
  return Invoke-WebRequest -Uri "$Base/api/user" -Method POST -Body $body -ContentType "application/json" -WebSession $session -SkipHttpErrorCheck -UseBasicParsing
}

function ExpectRedirect($url, $name) {
  $raw = curl.exe -s -o NUL -w "%{http_code}|%{redirect_url}" $url
  $parts = $raw -split "\|"
  $code = [int]$parts[0]
  $loc = $parts[1]
  Check $name ($code -eq 301 -or $code -eq 302) "status=$code location=$loc"
}

# 5. 链接增删改
$r = User "link.create" @{ title = "冒烟测试链接"; url = "example.com/smoke"; platform = "site"; hint = "临时" }
$id = ($r.Content | ConvertFrom-Json).id
Check "新建链接" ($r.StatusCode -eq 200 -and $id) "id=$id"

ExpectRedirect "$Base/go/$slug/$id" "链接跳转计数"

$r = User "link.toggle" @{ id = $id }
Check "停用链接" ($r.StatusCode -eq 200)

$r = User "link.toggle" @{ id = $id }
Check "重新启用链接" ($r.StatusCode -eq 200)

$r = User "link.move" @{ id = $id; direction = -1 }
Check "调整顺序" ($r.StatusCode -eq 200)

$r = User "link.delete" @{ id = $id }
Check "删除链接" ($r.StatusCode -eq 200)

# 5b. 模块（文本 / 图片 / 表单）
$r = User "block.create" @{ type = "text"; text = "冒烟测试的一段正文"; }
$textId = ($r.Content | ConvertFrom-Json).id
Check "新建文本模块" ($r.StatusCode -eq 200 -and $textId) "id=$textId"
$r = User "block.create" @{ type = "image"; images = @(); layout = "single" }
Check "图片模块缺图被拒绝" ($r.StatusCode -eq 400) $r.Content
$r = User "block.create" @{ type = "group"; title = "冒烟分组" }
Check "新建分组" ($r.StatusCode -eq 200)
$r = User "block.update" @{ id = $textId; type = "text"; text = "改过的正文" }
Check "修改文本模块" ($r.StatusCode -eq 200) $r.Content
$r = User "block.toggle" @{ id = $textId }
Check "停用模块" ($r.StatusCode -eq 200)
$r = User "block.toggle" @{ id = $textId }
Check "重新启用模块" ($r.StatusCode -eq 200)
$r = User "block.move" @{ id = $textId; direction = 1 }
Check "模块调序" ($r.StatusCode -eq 200)
$r = User "block.create" @{ type = "unknown" }
Check "未知模块类型被拒绝" ($r.StatusCode -eq 400) $r.Content

# 6. 地址校验：非法与占用
$r = User "profile.update" @{ slug = "bad slug!" }
Check "非法地址被拒绝" ($r.StatusCode -eq 400) $r.Content
$r = User "profile.update" @{ slug = "jiangye" }
Check "占用地址被拒绝" ($r.StatusCode -eq 400) $r.Content

# 7. 主题校验
$r = User "theme.update" @{ accent = "moss"; tone = "warm"; radius = 99 }
Check "非法圆角被拒绝" ($r.StatusCode -eq 400) $r.Content
$r = User "theme.update" @{ accent = "ink"; tone = "cool"; radius = 10 }
Check "合法主题保存" ($r.StatusCode -eq 200) $r.Content

# 8. 账号密码
$r = User "account.password" @{ password = "123" }
Check "过短密码被拒绝" ($r.StatusCode -eq 400) $r.Content
$r = User "account.password" @{ password = "smoke456" }
Check "修改密码" ($r.StatusCode -eq 200) $r.Content
$relogin = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$r = Invoke-WebRequest -Uri "$Base/api/auth" -Method POST -ContentType "application/json" -WebSession $relogin -SkipHttpErrorCheck -UseBasicParsing `
  -Body (@{ action = "login"; slug = $slug; password = "smoke456" } | ConvertTo-Json)
Check "新密码可登录" ($r.StatusCode -eq 200) $r.Content

# 9. 短链
$r = User "short.create" @{ code = "smoke"; target = "https://example.com/smoke"; note = "冒烟" }
Check "创建短链" ($r.StatusCode -eq 200) $r.Content
ExpectRedirect "$Base/s/$slug/smoke" "短链跳转"
$data = (Invoke-WebRequest -Uri "$Base/api/export?format=json" -WebSession $session -UseBasicParsing).Content | ConvertFrom-Json
$shortId = ($data.shorts | Where-Object { $_.code -eq "smoke" } | Select-Object -First 1).id
$r = User "short.delete" @{ id = $shortId }
Check "删除短链" ($r.StatusCode -eq 200)

# 9. 浏览统计（按 slug 记账）
$r = Invoke-WebRequest -Uri "$Base/api/track" -Method POST -ContentType "application/json" -SkipHttpErrorCheck -UseBasicParsing `
  -Body (@{ type = "view"; slug = $slug; referrer = "https://www.bilibili.com/video/x"; width = 390 } | ConvertTo-Json)
Check "浏览上报" ($r.StatusCode -eq 200)

# 9b. 表单模块 + 收件箱
$r = User "block.create" @{ type = "form"; title = "冒烟表单"; text = "随便说点"; hint = "收到" }
$formId = ($r.Content | ConvertFrom-Json).id
Check "新建表单模块" ($r.StatusCode -eq 200 -and $formId) "id=$formId"
$r = Invoke-WebRequest -Uri "$Base/api/form" -Method POST -ContentType "application/json" -SkipHttpErrorCheck -UseBasicParsing `
  -Body (@{ slug = $slug; blockId = $formId; name = "路人"; contact = "guest@example.com"; message = "这是一条冒烟留言" } | ConvertTo-Json)
Check "匿名提交表单" ($r.StatusCode -eq 200) $r.Content
$r = Invoke-WebRequest -Uri "$Base/api/form" -Method POST -ContentType "application/json" -SkipHttpErrorCheck -UseBasicParsing `
  -Body (@{ slug = $slug; blockId = $formId; name = "路人"; message = "" } | ConvertTo-Json)
Check "空留言被拒绝" ($r.StatusCode -eq 400) $r.Content
$r = Invoke-WebRequest -Uri "$Base/api/export?format=forms" -WebSession $session -SkipHttpErrorCheck -UseBasicParsing
Check "留言导出 CSV" ($r.StatusCode -eq 200 -and $r.Content -like "*冒烟留言*")
$r = Invoke-WebRequest -Uri "$Base/dashboard/inbox" -WebSession $session -SkipHttpErrorCheck -UseBasicParsing
Check "后台收件箱可访问" ($r.StatusCode -eq 200 -and $r.Content -like "*冒烟留言*")

# 9c. 页面设置：搜索开关、访问密码
$r = User "settings.update" @{ searchable = $false; showBranding = $false; password = "123456"; passwordHint = "问我要"; seoKeywords = "冒烟, 测试"; popup = @{ enabled = $false } }
Check "保存页面设置" ($r.StatusCode -eq 200) $r.Content
$r = Invoke-WebRequest -Uri "$Base/" -SkipHttpErrorCheck -UseBasicParsing
Check "关闭搜索后不在首页展示" (-not ($r.Content -like "*@$slug*"))
$gateSession = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$r = Invoke-WebRequest -Uri "$Base/$slug" -WebSession $gateSession -SkipHttpErrorCheck -UseBasicParsing
Check "设置密码后出现密码门" ($r.Content -like "*访问密码*")
$r = Invoke-WebRequest -Uri "$Base/api/unlock" -Method POST -ContentType "application/json" -WebSession $gateSession -SkipHttpErrorCheck -UseBasicParsing `
  -Body (@{ slug = $slug; password = "wrong" } | ConvertTo-Json)
Check "错误密码被拒绝" ($r.StatusCode -eq 403) $r.Content
$r = Invoke-WebRequest -Uri "$Base/api/unlock" -Method POST -ContentType "application/json" -WebSession $gateSession -SkipHttpErrorCheck -UseBasicParsing `
  -Body (@{ slug = $slug; password = "123456" } | ConvertTo-Json)
Check "正确密码通过" ($r.StatusCode -eq 200) $r.Content
$r = Invoke-WebRequest -Uri "$Base/$slug" -WebSession $gateSession -SkipHttpErrorCheck -UseBasicParsing
Check "密码后能看到正文" ($r.StatusCode -eq 200 -and $r.Content -like "*冒烟测试*")
$r = User "settings.update" @{ searchable = $true; showBranding = $true; password = ""; seoKeywords = "" }
Check "关闭访问密码" ($r.StatusCode -eq 200) $r.Content
$r = Invoke-WebRequest -Uri "$Base/api/qr?text=$([uri]::EscapeDataString("$Base/$slug"))" -SkipHttpErrorCheck -UseBasicParsing
Check "二维码 SVG" ($r.StatusCode -eq 200 -and $r.Headers["Content-Type"] -like "image/svg*")

# 11. 导出
$r = Invoke-WebRequest -Uri "$Base/api/export?format=csv" -WebSession $session -SkipHttpErrorCheck -UseBasicParsing
Check "CSV 导出" ($r.StatusCode -eq 200)
$r = Invoke-WebRequest -Uri "$Base/api/export?format=json" -WebSession $session -SkipHttpErrorCheck -UseBasicParsing
Check "JSON 导出带 slug" (($r.Content | ConvertFrom-Json).slug -eq $slug)

# 12. 公开页面
$r = Invoke-WebRequest -Uri "$Base/" -SkipHttpErrorCheck -UseBasicParsing
Check "产品首页可访问" ($r.StatusCode -eq 200 -and $r.Content -like "*主页上能放什么*")
$r = Invoke-WebRequest -Uri "$Base/register" -SkipHttpErrorCheck -UseBasicParsing
Check "注册页可访问" ($r.StatusCode -eq 200)
$r = Invoke-WebRequest -Uri "$Base/login" -SkipHttpErrorCheck -UseBasicParsing
Check "登录页可访问" ($r.StatusCode -eq 200)
$r = Invoke-WebRequest -Uri "$Base/$slug" -SkipHttpErrorCheck -UseBasicParsing
Check "新账号主页可访问" ($r.StatusCode -eq 200)
$previewUrl = "$Base/$slug" + "?preview=1&accent=ink&tone=dark&radius=12"
$r = Invoke-WebRequest -Uri $previewUrl -SkipHttpErrorCheck -UseBasicParsing
Check "预览参数可用" ($r.StatusCode -eq 200) "status=$($r.StatusCode)"
$r = Invoke-WebRequest -Uri "$Base/nobody-here" -SkipHttpErrorCheck -UseBasicParsing
Check "未知地址 404" ($r.StatusCode -eq 404)
$r = Invoke-WebRequest -Uri "$Base/api/auth" -Method POST -ContentType "application/json" -SkipHttpErrorCheck -UseBasicParsing `
  -Body (@{ action = "register"; slug = "dashboard"; password = "smoke123" } | ConvertTo-Json)
Check "保留地址不能注册" ($r.StatusCode -eq 400) "status=$($r.StatusCode)"

# 13. 示例账号登录
$demo = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$r = Invoke-WebRequest -Uri "$Base/api/auth" -Method POST -ContentType "application/json" -WebSession $demo -SkipHttpErrorCheck -UseBasicParsing `
  -Body (@{ action = "login"; slug = "jiangye"; password = $Password } | ConvertTo-Json)
Check "示例账号登录" ($r.StatusCode -eq 200) $r.Content
$r = Invoke-WebRequest -Uri "$Base/jiangye" -SkipHttpErrorCheck -UseBasicParsing
Check "示例主页可访问" ($r.StatusCode -eq 200)

Write-Output ""
Write-Output $(if ($fails -eq 0) { "全部通过" } else { "$fails 项失败" })
exit $fails
