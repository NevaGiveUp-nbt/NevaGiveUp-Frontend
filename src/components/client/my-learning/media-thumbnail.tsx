import Image from "next/image";
import { useState } from "react";

export function MediaThumbnail({
  customUrl,
  title = "",
}: {
  customUrl?: string | null;
  title?: string;
}) {
  const [failedUrl, setFailedUrl] = useState<string>();
  if (!customUrl || failedUrl === customUrl) {
    return (
      <div className="grid size-full place-items-center bg-muted text-center text-xs text-muted-foreground">
        Không có ảnh
      </div>
    );
  }

  return (
    <Image
      unoptimized
      width={640}
      height={360}
      src={customUrl}
      alt={title}
      className="size-full object-cover"
      onError={() => setFailedUrl(customUrl)}
    />
  );
}
