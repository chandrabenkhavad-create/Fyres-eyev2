
"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { type Stock } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";

interface StockDetailSheetProps {
  stock: Stock | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function StockDetailSheet({
  stock,
  isOpen,
  onClose,
}: StockDetailSheetProps) {
  if (!stock) return null;

  const handleFyersChartClick = () => {
    const fyersUrl = `https://trading.fyers.in/chart/${stock.symbol}`;
    window.open(fyersUrl, "_blank");
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="bottom" className="sm:max-w-none md:w-[60%] lg:w-[40%] mx-auto">
        <SheetHeader>
          <SheetTitle className="font-headline text-2xl">
            {stock.symbol}
          </SheetTitle>
           <SheetDescription asChild>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                 <span className="text-lg font-bold text-foreground">{stock.ltp.toFixed(2)}</span>
                <Badge
                    variant={"outline"}
                    className={cn(
                    "text-lg",
                    stock.change >= 0
                        ? "border-green-300 text-green-600"
                        : "border-red-300 text-red-600"
                    )}
                >
                    {stock.change.toFixed(2)}%
                </Badge>
            </div>
          </SheetDescription>
        </SheetHeader>
        <Separator className="my-4" />
        <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex justify-between">
                <span className="text-muted-foreground">Upper Circuit</span>
                <span className="font-medium">{stock.upperCircuit.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
                <span className="text-muted-foreground">Lower Circuit</span>
                <span className="font-medium">{stock.lowerCircuit.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
                <span className="text-muted-foreground">Open</span>
                <span className="font-medium">{stock.open.toFixed(2)}</span>
            </div>
             <div className="flex justify-between">
                <span className="text-muted-foreground">High</span>
                <span className="font-medium">{stock.high.toFixed(2)}</span>
            </div>
             <div className="flex justify-between">
                <span className="text-muted-foreground">Low</span>
                <span className="font-medium">{stock.low.toFixed(2)}</span>
            </div>
             <div className="flex justify-between">
                <span className="text-muted-foreground">Prev. Close</span>
                <span className="font-medium">{stock.prevClose.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
                <span className="text-muted-foreground">Volume</span>
                <span className="font-medium">{stock.volume.toLocaleString()}</span>
            </div>
             <div className="flex justify-between">
                <span className="text-muted-foreground">Rel. Volume</span>
                <span className="font-medium">{stock.relVolume.toFixed(2)}x</span>
            </div>
        </div>
        <SheetFooter className="mt-6">
          <Button variant="outline" onClick={onClose}>Close</Button>
          <Button onClick={handleFyersChartClick}>View on Fyers Chart</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
