import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface ResponsiveContainerProps {
  children: ReactNode;
  className?: string;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  centerContent?: boolean;
  fullHeight?: boolean;
}

const maxWidthClasses = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
  full: 'max-w-full'
};

const paddingClasses = {
  none: 'p-0',
  sm: 'p-2 sm:p-4',
  md: 'p-4 sm:p-6 md:p-8',
  lg: 'p-4 sm:p-6 md:p-8 lg:p-12'
};

export function ResponsiveContainer({
  children,
  className,
  maxWidth = 'full',
  padding = 'md',
  centerContent = false,
  fullHeight = false
}: ResponsiveContainerProps) {
  return (
    <div
      className={cn(
        'w-full mx-auto',
        maxWidthClasses[maxWidth],
        paddingClasses[padding],
        centerContent && 'flex items-center justify-center min-h-[50vh]',
        fullHeight && 'min-h-screen flex flex-col',
        className
      )}
    >
      {children}
    </div>
  );
}

// Responsive Grid component
interface ResponsiveGridProps {
  children: ReactNode;
  columns?: {
    default: number;
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
  };
  gap?: 'sm' | 'md' | 'lg';
  className?: string;
}

const gapClasses = {
  sm: 'gap-2 sm:gap-3',
  md: 'gap-3 sm:gap-4 md:gap-6',
  lg: 'gap-4 sm:gap-6 md:gap-8'
};

export function ResponsiveGrid({
  children,
  columns = { default: 1, sm: 2, md: 3, lg: 4 },
  gap = 'md',
  className
}: ResponsiveGridProps) {
  const gridClasses = [
    `grid-cols-${columns.default}`,
    columns.sm && `sm:grid-cols-${columns.sm}`,
    columns.md && `md:grid-cols-${columns.md}`,
    columns.lg && `lg:grid-cols-${columns.lg}`,
    columns.xl && `xl:grid-cols-${columns.xl}`
  ].filter(Boolean).join(' ');

  return (
    <div
      className={cn(
        'grid',
        gridClasses,
        gapClasses[gap],
        className
      )}
    >
      {children}
    </div>
  );
}

// Responsive Flex component
interface ResponsiveFlexProps {
  children: ReactNode;
  direction?: 'row' | 'col';
  align?: 'start' | 'center' | 'end' | 'stretch';
  justify?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
  wrap?: boolean;
  gap?: 'sm' | 'md' | 'lg';
  className?: string;
}

const flexDirectionClasses = {
  row: 'flex-row',
  col: 'flex-col'
};

const alignClasses = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  stretch: 'items-stretch'
};

const justifyClasses = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
  between: 'justify-between',
  around: 'justify-around',
  evenly: 'justify-evenly'
};

export function ResponsiveFlex({
  children,
  direction = 'row',
  align = 'center',
  justify = 'start',
  wrap = false,
  gap = 'md',
  className
}: ResponsiveFlexProps) {
  return (
    <div
      className={cn(
        'flex',
        flexDirectionClasses[direction],
        alignClasses[align],
        justifyClasses[justify],
        wrap && 'flex-wrap',
        gapClasses[gap],
        className
      )}
    >
      {children}
    </div>
  );
}

// Responsive Text component
interface ResponsiveTextProps {
  children: ReactNode;
  size?: 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl';
  weight?: 'normal' | 'medium' | 'semibold' | 'bold';
  align?: 'left' | 'center' | 'right';
  className?: string;
}

const textSizeClasses = {
  xs: 'text-xs sm:text-sm',
  sm: 'text-sm sm:text-base',
  base: 'text-base sm:text-lg',
  lg: 'text-lg sm:text-xl',
  xl: 'text-xl sm:text-2xl',
  '2xl': 'text-2xl sm:text-3xl',
  '3xl': 'text-3xl sm:text-4xl',
  '4xl': 'text-4xl sm:text-5xl'
};

const textAlignClasses = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right'
};

const textWeightClasses = {
  normal: 'font-normal',
  medium: 'font-medium',
  semibold: 'font-semibold',
  bold: 'font-bold'
};

export function ResponsiveText({
  children,
  size = 'base',
  weight = 'normal',
  align = 'left',
  className
}: ResponsiveTextProps) {
  return (
    <div
      className={cn(
        textSizeClasses[size],
        textWeightClasses[weight],
        textAlignClasses[align],
        className
      )}
    >
      {children}
    </div>
  );
}

// Responsive Card with mobile optimizations
interface ResponsiveCardProps {
  children: ReactNode;
  className?: string;
  padding?: 'sm' | 'md' | 'lg';
  hover?: boolean;
  fullWidth?: boolean;
}

export function ResponsiveCard({
  children,
  className,
  padding = 'md',
  hover = false,
  fullWidth = false
}: ResponsiveCardProps) {
  return (
    <div
      className={cn(
        'bg-card text-card-foreground rounded-lg border shadow-sm',
        padding === 'sm' && 'p-3 sm:p-4',
        padding === 'md' && 'p-4 sm:p-6',
        padding === 'lg' && 'p-6 sm:p-8',
        hover && 'hover:shadow-md transition-shadow duration-200',
        fullWidth && 'w-full',
        className
      )}
    >
      {children}
    </div>
  );
}

// Mobile-optimized button group
interface ResponsiveButtonGroupProps {
  children: ReactNode;
  direction?: 'horizontal' | 'vertical';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  className?: string;
}

export function ResponsiveButtonGroup({
  children,
  direction = 'horizontal',
  size = 'md',
  fullWidth = false,
  className
}: ResponsiveButtonGroupProps) {
  return (
    <div
      className={cn(
        'flex gap-2',
        direction === 'vertical' && 'flex-col',
        direction === 'horizontal' && 'flex-row flex-wrap',
        size === 'sm' && 'gap-1 sm:gap-2',
        size === 'md' && 'gap-2 sm:gap-3',
        size === 'lg' && 'gap-3 sm:gap-4',
        fullWidth && 'w-full',
        className
      )}
    >
      {children}
    </div>
  );
}

// Responsive form layout
interface ResponsiveFormProps {
  children: ReactNode;
  columns?: 1 | 2;
  gap?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function ResponsiveForm({
  children,
  columns = 1,
  gap = 'md',
  className
}: ResponsiveFormProps) {
  return (
    <div
      className={cn(
        'space-y-4',
        columns === 2 && 'sm:grid sm:grid-cols-2 sm:gap-x-4 sm:space-y-0',
        gap === 'sm' && 'space-y-3 sm:space-y-3',
        gap === 'md' && 'space-y-4 sm:space-y-4',
        gap === 'lg' && 'space-y-6 sm:space-y-6',
        className
      )}
    >
      {children}
    </div>
  );
}
