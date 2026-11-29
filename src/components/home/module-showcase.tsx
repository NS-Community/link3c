import UiIcon from "@/components/ui-icon";
import { BLOCK_TYPES } from "@/lib/blocks";

/** 十二种模块的静态样张，用的是真实组件的缩小版样式，不是插画。 */
export default function ModuleShowcase() {
  const preview = {
    link: (
      <div className="ms-links">
        <div className="ms-link">
          <span className="ms-link-icon">
            <UiIcon name="globe" size={9} />
          </span>
          <span>作品集 2026</span>
          <UiIcon name="arrow-up-right" size={8} />
        </div>
        <div className="ms-link">
          <span className="ms-link-icon">
            <UiIcon name="mail" size={9} />
          </span>
          <span>合作邮箱</span>
          <UiIcon name="arrow-up-right" size={8} />
        </div>
      </div>
    ),
    group: (
      <div className="ms-groupbox">
        <div className="ms-group">
          <span>视频</span>
          <i />
          <em>3</em>
        </div>
        <div className="ms-subrow">
          <span className="ms-subdot" />
          <span>120 道砖瓦实验</span>
        </div>
        <div className="ms-subrow">
          <span className="ms-subdot" />
          <span>开服记录 · 上</span>
        </div>
      </div>
    ),
    text: (
      <p className="ms-text">一个人做一期要十六天。更新慢，但没有水视频。</p>
    ),
    image: (
      <div className="ms-image">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/photo-hall.jpg" alt="" loading="lazy" />
      </div>
    ),
    video: (
      <div className="ms-video">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/cover-video.jpg" alt="" loading="lazy" />
        <span className="ms-play">
          <UiIcon name="play" size={9} />
        </span>
      </div>
    ),
    music: (
      <div className="ms-music">
        <div className="ms-music-head">
          <UiIcon name="music" size={9} />
          <span>环境录音</span>
        </div>
        <div className="ms-wave" aria-hidden="true">
          {[7, 13, 9, 17, 11, 6, 14, 8, 16, 10, 5, 12].map((height, index) => (
            <i key={index} style={{ height }} />
          ))}
        </div>
      </div>
    ),
    copy: (
      <div className="ms-copy">
        <span className="ms-copy-label">提取码</span>
        <span className="ms-copy-text">jy3c</span>
        <span className="ms-copy-btn">复制</span>
      </div>
    ),
    file: (
      <div className="ms-file">
        <UiIcon name="file-text" size={11} />
        <span>剪辑预设清单</span>
        <em>PDF</em>
      </div>
    ),
    form: (
      <div className="ms-form">
        <div className="ms-input" />
        <div className="ms-input" />
        <div className="ms-form-foot">
          <i />
          <span>发送</span>
        </div>
      </div>
    ),
    map: (
      <div className="ms-map">
        <UiIcon name="map-pin" size={11} />
        <div>
          <span>工作室</span>
          <em>邢台 · 桥东区</em>
        </div>
      </div>
    ),
    qr: (
      <div className="ms-qr">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/api/qr?text=https%3A%2F%2Fexample.com%2Fjiangye" alt="" width={50} height={50} />
        <div>
          <span>公众号</span>
          <em>扫码关注</em>
        </div>
      </div>
    ),
    divider: (
      <div className="ms-divider">
        <span className="ms-divider-label">分割线</span>
        <i />
      </div>
    ),
  } as const;

  return (
    <div className="module-grid">
      {BLOCK_TYPES.map((item) => (
        <article className="module-card" key={item.type}>
          <div className="module-preview" data-type={item.type}>
            {preview[item.type]}
          </div>
          <div className="module-meta">
            <span className="module-name">{item.label}</span>
            <span className="module-desc">{item.desc}</span>
          </div>
        </article>
      ))}
    </div>
  );
}
