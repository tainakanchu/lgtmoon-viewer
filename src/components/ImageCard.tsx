import { useState } from "react";

type ImageCardProps = {
  url: string;
  imageNumber: number;
  onRemove?: () => void;
  onIgnore?: (imageNumber: number) => void;
  showActions?: boolean;
};

export function ImageCard({
  url,
  imageNumber,
  onRemove,
  onIgnore,
  showActions = true,
}: ImageCardProps) {
  const [copied, setCopied] = useState(false);
  const [stamped, setStamped] = useState(false);

  const copyMarkdown = async () => {
    await navigator.clipboard.writeText(`![LGTM](${url})`);
  };

  const handleCopy = async () => {
    await copyMarkdown();
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  // 画像そのものもコピーの入口にして、押した手応えをハンコで返す
  const handleStamp = async () => {
    await copyMarkdown();
    setStamped(true);
    setTimeout(() => setStamped(false), 1200);
  };

  return (
    <div className="image-card">
      <span className="image-number">#{imageNumber}</span>
      <button
        type="button"
        className={`image-card-img-wrapper${stamped ? " stamped" : ""}`}
        onClick={handleStamp}
        aria-label={`Copy markdown for LGTM #${imageNumber}`}
      >
        <img src={url} alt={`LGTM #${imageNumber}`} loading="lazy" />
        <span className="image-card-stamp" aria-hidden="true">
          <span>COPIED</span>
        </span>
      </button>
      {showActions && (
        <div className="image-card-info">
          <div className="image-card-actions">
            <button className="btn btn-sm" onClick={handleCopy}>
              {copied ? "Copied!" : "Copy URL"}
            </button>
            {onRemove && (
              <button className="btn btn-sm btn-danger" onClick={onRemove}>
                Remove
              </button>
            )}
            {onIgnore && (
              <button
                className="btn btn-sm btn-secondary"
                onClick={() => onIgnore(imageNumber)}
              >
                Ignore
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
