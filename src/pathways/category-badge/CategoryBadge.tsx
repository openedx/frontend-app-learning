import { Badge } from '@openedx/paragon';

export interface CategoryBadgeProps {
  categoryLabel: string;
  categoryBackgroundColor: string;
  categoryTextColor: string;
}

export const CategoryBadge = ({
  categoryLabel,
  categoryBackgroundColor,
  categoryTextColor,
}: CategoryBadgeProps) => (
  <Badge
    style={{
      backgroundColor: categoryBackgroundColor,
      color: categoryTextColor,
    }}
  >
    {categoryLabel}
  </Badge>
);
