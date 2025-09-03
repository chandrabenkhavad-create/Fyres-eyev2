
"use client";
import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
  ResizableTableHead,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { type Stock } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Bookmark } from "lucide-react";
import StockDetailSheet from "@/components/stock-detail-sheet";


interface ShortlistedStocksProps {
  stocks: Stock[];
  onToggleShortlist: (stock: Stock) => void;
}

export default function ShortlistedStocks({ stocks, onToggleShortlist }: ShortlistedStocksProps) {
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null);
  const [widths, setWidths] = useState([50, 100, 150, 100, 120, 120, 150]);

  const handleResize = (index: number) => (width: number) => {
    const newWidths = [...widths];
    newWidths[index] = width;
    setWidths(newWidths);
  };


  const handleRowClick = (stock: Stock) => {
    setSelectedStock(stock);
  };
  
  const handleSheetClose = () => {
    setSelectedStock(null);
  };


  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Shortlisted Stocks</CardTitle>
        <CardDescription>
          Your bookmarked stocks. Click the bookmark again to remove them.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-y-auto max-h-[70vh]">
          <Table>
            <TableHeader>
              <TableRow>
                <ResizableTableHead width={widths[0]} onResize={handleResize(0)}></ResizableTableHead>
                <ResizableTableHead width={widths[1]} onResize={handleResize(1)}>Time</ResizableTableHead>
                <ResizableTableHead width={widths[2]} onResize={handleResize(2)}>Symbol</ResizableTableHead>
                <ResizableTableHead width={widths[3]} onResize={handleResize(3)} className="text-right">LTP</ResizableTableHead>
                <ResizableTableHead width={widths[4]} onResize={handleResize(4)} className="text-right">% Change</ResizableTableHead>
                <ResizableTableHead width={widths[5]} onResize={handleResize(5)} className="text-right">Rel. Volume</ResizableTableHead>
                <ResizableTableHead width={widths[6]} onResize={handleResize(6)} className="text-right">1-Min % Change</ResizableTableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stocks.length > 0 ? (
                stocks.map((stock) => (
                  <TableRow
                    key={stock.id}
                    className={cn(
                      "cursor-pointer",
                      stock.oneMinChange >= 0.95 &&
                        "bg-yellow-100 dark:bg-yellow-900/50"
                    )}
                     onClick={() => handleRowClick(stock)}
                  >
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleShortlist(stock);
                        }}
                      >
                        <Bookmark className="h-4 w-4 fill-primary text-primary" />
                      </Button>
                    </TableCell>
                    <TableCell>{stock.time}</TableCell>
                    <TableCell>
                      <div className="font-medium">{stock.symbol}</div>
                    </TableCell>
                    <TableCell className="text-right">
                      {stock.ltp.toFixed(2)}
                    </TableCell>
                    <TableCell
                      className={cn(
                        "text-right",
                        stock.change >= 0 ? "text-green-600" : "text-red-600"
                      )}
                    >
                      {stock.change.toFixed(2)}%
                    </TableCell>
                    <TableCell className="text-right">
                      {stock.relVolume.toFixed(2)}x
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge
                        variant={"outline"}
                        className={cn(
                          stock.oneMinChange >= 0
                            ? "border-green-300 text-green-600"
                            : "border-red-300 text-red-600"
                        )}
                      >
                        {stock.oneMinChange.toFixed(2)}%
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="text-center">
                    No stocks shortlisted yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
      <StockDetailSheet stock={selectedStock} isOpen={!!selectedStock} onClose={handleSheetClose} />
    </Card>
  );
}
