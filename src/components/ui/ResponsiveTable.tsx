import React from 'react';
import { WOBBLY_RADIUS } from '../../config/tokens';
import { useBreakpoint } from '../../hooks/useBreakpoint';

export interface TableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right' | 'center';
  render: (row: T) => React.ReactNode;
  mobileHide?: boolean;
}

interface ResponsiveTableProps<T> {
  data: T[];
  columns: TableColumn<T>[];
  keyExtractor: (row: T) => string;
  onRowClick?: (row: T) => void;
  renderMobileFooter?: (row: T) => React.ReactNode;
}

export function ResponsiveTable<T>({
  data,
  columns,
  keyExtractor,
  onRowClick,
  renderMobileFooter,
}: ResponsiveTableProps<T>) {
  const { isMobile, isTablet } = useBreakpoint();

  if (isMobile) {
    return (
      <div className="space-y-3">
        {data.map((row, idx) => (
          <div
            key={keyExtractor(row)}
            onClick={onRowClick ? () => onRowClick(row) : undefined}
            className={`bg-white border-2 border-[#2d2d2d] p-4 space-y-2.5 ${
              onRowClick ? 'cursor-pointer active:translate-y-0.5' : ''
            }`}
            style={{
              borderRadius: WOBBLY_RADIUS.wobblyMd,
              boxShadow: '3px 3px 0px #2d2d2d',
              transform: `rotate(${idx % 2 === 0 ? '-0.4deg' : '0.4deg'})`,
            }}
          >
            {columns
              .filter((c) => !c.mobileHide)
              .map((col, colIdx) => (
                <div
                  key={col.key}
                  className={
                    colIdx === 0
                      ? 'border-b-2 border-dashed border-[#2d2d2d]/20 pb-2'
                      : 'flex items-start justify-between gap-3 text-base'
                  }
                >
                  {colIdx === 0 ? (
                    <div className="font-heading text-lg text-[#2d2d2d]">
                      {col.render(row)}
                    </div>
                  ) : (
                    <>
                      <span className="text-sm font-bold text-[#2d2d2d]/70 shrink-0">
                        {col.header}
                      </span>
                      <div className="text-right tabular-nums min-w-0">
                        {col.render(row)}
                      </div>
                    </>
                  )}
                </div>
              ))}
            {renderMobileFooter && (
              <div className="pt-2 border-t-2 border-dashed border-[#2d2d2d]/20">
                {renderMobileFooter(row)}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      className="w-full overflow-x-auto sketch-scroll bg-white border-2 border-[#2d2d2d]"
      style={{
        borderRadius: WOBBLY_RADIUS.wobblyMd,
        boxShadow: '4px 4px 0px rgba(45,45,45,0.14)',
      }}
    >
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b-2 border-[#2d2d2d] bg-[#FFFEF3]">
            {columns.map((col, idx) => (
              <th
                key={col.key}
                className={`font-heading text-base md:text-lg text-[#2d2d2d] px-4 py-3 whitespace-nowrap ${
                  col.align === 'right'
                    ? 'text-right'
                    : col.align === 'center'
                      ? 'text-center'
                      : 'text-left'
                } ${
                  isTablet && idx === 0
                    ? 'sticky left-0 z-10 bg-[#FFFEF3] border-r-2 border-dashed border-[#2d2d2d]/30'
                    : ''
                }`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr
              key={keyExtractor(row)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={`border-b border-dashed border-[#2d2d2d]/25 last:border-b-0 ${
                onRowClick
                  ? 'cursor-pointer hover:bg-[#FFFEF3]/80 transition-colors'
                  : ''
              }`}
            >
              {columns.map((col, idx) => (
                <td
                  key={col.key}
                  className={`px-4 py-3 text-base text-[#2d2d2d] tabular-nums align-middle ${
                    col.align === 'right'
                      ? 'text-right'
                      : col.align === 'center'
                        ? 'text-center'
                        : 'text-left'
                  } ${
                    isTablet && idx === 0
                      ? 'sticky left-0 z-10 bg-white border-r-2 border-dashed border-[#2d2d2d]/25'
                      : ''
                  }`}
                >
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
