import React, { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PdfCardLayoutProps {
    children: ReactNode;
    className?: string;
    columns?: 1 | 2 | 3 | 4 | 5 | 6;
    gap?: 'sm' | 'md' | 'lg' | 'xl';
    padding?: 'none' | 'sm' | 'md' | 'lg';
    maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
    centerContent?: boolean;
    showGridLines?: boolean;
    animateOnLoad?: boolean;
}

export const PdfCardLayout: React.FC<PdfCardLayoutProps> = ({
    children,
    className,
    columns = 4,
    gap = 'md',
    padding = 'md',
    maxWidth = 'full',
    centerContent = true,
    showGridLines = false,
    animateOnLoad = true,
}) => {
    const getGridColumns = () => {
        const columnClasses = {
            1: 'grid-cols-1',
            2: 'grid-cols-1 sm:grid-cols-2',
            3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
            4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
            5: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5',
            6: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6',
        };
        return columnClasses[columns];
    };

    const getGapClasses = () => {
        const gapClasses = {
            sm: 'gap-2',
            md: 'gap-4',
            lg: 'gap-6',
            xl: 'gap-8',
        };
        return gapClasses[gap];
    };

    const getPaddingClasses = () => {
        const paddingClasses = {
            none: '',
            sm: 'p-2',
            md: 'p-4',
            lg: 'p-6',
        };
        return paddingClasses[padding];
    };

    const getMaxWidthClasses = () => {
        const maxWidthClasses = {
            sm: 'max-w-sm',
            md: 'max-w-md',
            lg: 'max-w-lg',
            xl: 'max-w-xl',
            full: 'max-w-full',
        };
        return maxWidthClasses[maxWidth];
    };

    const getAnimationClasses = () => {
        if (!animateOnLoad) return '';
        return 'animate-in fade-in-0 slide-in-from-bottom-4 duration-500';
    };

    return (
        <div
            className={cn(
                'w-full',
                centerContent && 'mx-auto',
                getMaxWidthClasses(),
                className
            )}
        >
            <div
                className={cn(
                    'grid',
                    getGridColumns(),
                    getGapClasses(),
                    getPaddingClasses(),
                    showGridLines && 'border border-gray-200 rounded-lg p-4',
                    getAnimationClasses()
                )}
            >
                {children}
            </div>
        </div>
    );
};

// Additional layout variants
export const PdfCardLayoutCompact: React.FC<Omit<PdfCardLayoutProps, 'columns' | 'gap' | 'padding'>> = (props) => (
    <PdfCardLayout
        {...props}
        columns={6}
        gap="sm"
        padding="sm"
    />
);

export const PdfCardLayoutWide: React.FC<Omit<PdfCardLayoutProps, 'columns' | 'gap' | 'padding'>> = (props) => (
    <PdfCardLayout
        {...props}
        columns={3}
        gap="lg"
        padding="lg"
    />
);

export const PdfCardLayoutMobile: React.FC<Omit<PdfCardLayoutProps, 'columns' | 'gap' | 'padding'>> = (props) => (
    <PdfCardLayout
        {...props}
        columns={1}
        gap="md"
        padding="md"
    />
);

// Container wrapper for additional styling
export const PdfCardContainer: React.FC<{
    children: ReactNode;
    className?: string;
    title?: string;
    description?: string;
    showHeader?: boolean;
    headerClassName?: string;
}> = ({
    children,
    className,
    title,
    description,
    showHeader = false,
    headerClassName,
}) => {
        return (
            <div className={cn('space-y-6', className)}>
                {showHeader && (title || description) && (
                    <div className={cn('text-center space-y-2', headerClassName)}>
                        {title && (
                            <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
                        )}
                        {description && (
                            <p className="text-gray-600 max-w-2xl mx-auto">{description}</p>
                        )}
                    </div>
                )}
                {children}
            </div>
        );
    };

// Loading state component
export const PdfCardLayoutSkeleton: React.FC<{
    count?: number;
    columns?: 1 | 2 | 3 | 4 | 5 | 6;
    className?: string;
}> = ({ count = 6, columns = 4, className }) => {
    const skeletons = Array.from({ length: count }, (_, i) => (
        <div
            key={i}
            className="aspect-[3/4] bg-gray-200 rounded-xl animate-pulse"
        />
    ));

    return (
        <PdfCardLayout columns={columns} className={className}>
            {skeletons}
        </PdfCardLayout>
    );
};

// Empty state component
export const PdfCardLayoutEmpty: React.FC<{
    title?: string;
    description?: string;
    icon?: ReactNode;
    action?: ReactNode;
    className?: string;
}> = ({
    title = "No PDF cards found",
    description = "Upload or add some PDF cards to get started.",
    icon,
    action,
    className,
}) => {
        return (
            <div className={cn('text-center py-12', className)}>
                {icon && (
                    <div className="mx-auto w-12 h-12 text-gray-400 mb-4">
                        {icon}
                    </div>
                )}
                <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-600 mb-6">{description}</p>
                {action && (
                    <div className="flex justify-center">
                        {action}
                    </div>
                )}
            </div>
        );
    };

export default PdfCardLayout;
