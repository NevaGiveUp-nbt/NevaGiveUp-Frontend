import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

export function LibraryPagination({
  page,
  totalPages,
  onChange,
  disabled = false,
  label = "Phân trang",
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  disabled?: boolean;
  label?: string;
}) {
  if (totalPages <= 1 && page === 1) return null;

  const lastPage = Math.max(1, totalPages);
  const current = Math.min(page, lastPage);
  const pageNumbers = [
    ...new Set([1, current - 1, current, current + 1, lastPage]),
  ]
    .filter((number) => number >= 1 && number <= lastPage)
    .sort((a, b) => a - b);

  return (
    <Pagination aria-label={label} className="mt-5 justify-end">
      <PaginationContent className="flex-wrap justify-end">
        <PaginationItem>
          <PaginationPrevious
            asButton
            text="Trang trước"
            aria-label="Trang trước"
            disabled={disabled || page <= 1}
            onClick={() => onChange(Math.min(page - 1, lastPage))}
          />
        </PaginationItem>
        {pageNumbers.map((number, index) => (
          <PaginationItem key={number} className="flex items-center">
            {index > 0 && number - pageNumbers[index - 1] > 1 && (
              <PaginationEllipsis />
            )}
            <PaginationLink
              asButton
              isActive={number === page}
              aria-label={`Trang ${number}`}
              disabled={disabled}
              onClick={() => {
                if (number !== page) onChange(number);
              }}
            >
              {number}
            </PaginationLink>
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext
            asButton
            text="Trang sau"
            aria-label="Trang sau"
            disabled={disabled || page >= totalPages}
            onClick={() => onChange(page + 1)}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
