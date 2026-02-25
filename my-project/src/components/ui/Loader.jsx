import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';

const Loader = ({ className, size = 24 }) => (
    <div className={cn("flex justify-center items-center", className)}>
        <Loader2 className="animate-spin text-blue-600" size={size} />
    </div>
);

export default Loader;
