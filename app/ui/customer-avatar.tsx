import Image from 'next/image';

export function CustomerAvatar({
  name,
  imageUrl,
  size = 28,
  className = 'rounded-full',
}: {
  name: string;
  imageUrl: string;
  size?: number;
  className?: string;
}) {
  return (
    <Image
      src={imageUrl}
      className={className}
      alt={`${name}'s profile picture`}
      width={size}
      height={size}
    />
  );
}

export function CustomerNameWithAvatar({
  name,
  imageUrl,
}: {
  name: string;
  imageUrl: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <CustomerAvatar name={name} imageUrl={imageUrl} />
      <p>{name}</p>
    </div>
  );
}
