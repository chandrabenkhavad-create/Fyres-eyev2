
"use client";
import { useState, useEffect } from "react";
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
import { getSymbolList } from "@/lib/symbol-master";
import StockDetailSheet from "@/components/stock-detail-sheet";

// Function to generate mock stock data
const generateMockStocks = (count: number): Stock[] => {
  const stocks: Stock[] = [];
  const symbols = getSymbolList();
  
  for (let i = 0; i < count; i++) {
    const symbol = symbols[i % symbols.length];
    const ltp = parseFloat((Math.random() * 4000 + 500).toFixed(2));
    const prevClose = ltp * (1 + (Math.random() - 0.5) * 0.1);
    const change = parseFloat((((ltp - prevClose) / prevClose) * 100).toFixed(2));
    const oneMinChange = parseFloat(((Math.random() - 0.5) * 2).toFixed(2));
    stocks.push({
      id: `${symbol}-${i}`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      symbol: symbol,
      ltp: ltp,
      change: change,
      relVolume: parseFloat((Math.random() * 5 + 0.5).toFixed(2)),
      oneMinChange: oneMinChange,
      volume: Math.floor(Math.random() * 2000000),
      close: ltp,
      open: parseFloat((ltp * (1 + (Math.random() - 0.5) * 0.02)).toFixed(2)),
      high: parseFloat((ltp * (1 + Math.random() * 0.03)).toFixed(2)),
      low: parseFloat((ltp * (1 - Math.random() * 0.03)).toFixed(2)),
      prevClose: parseFloat(prevClose.toFixed(2)),
      upperCircuit: parseFloat((ltp * 1.1).toFixed(2)),
      lowerCircuit: parseFloat((ltp * 0.9).toFixed(2)),
    });
  }
  return stocks;
};

interface AllStocksProps {
  onToggleShortlist: (stock: Stock) => void;
  shortlistedStocks: Stock[];
}

export default function AllStocks({ onToggleShortlist, shortlistedStocks }: AllStocksProps) {
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null);
  const [widths, setWidths] = useState([50, 100, 150, 100, 120, 120, 150]);

  const handleResize = (index: number) => (width: number) => {
    const newWidths = [...widths];
    newWidths[index] = width;
    setWidths(newWidths);
  };


  useEffect(() => {
    // In a real application, you would fetch this data from the Fyers API
    // For now, we continue to use mock data, but with symbols from the master
    setStocks(generateMockStocks(50));

    const interval = setInterval(() => {
      setStocks((prevStocks) => {
        const updatedStocks = prevStocks.map((stock) => {
          const changeFactor = (Math.random() - 0.5) * 0.02;
          const newLtp = parseFloat((stock.ltp * (1 + changeFactor)).toFixed(2));
          const newChange = parseFloat(
            (((newLtp - stock.prevClose) / stock.prevClose) * 100).toFixed(2)
          );
          const newOneMinChange = parseFloat(
            ((Math.random() - 0.5) * 2).toFixed(2)
          );
          return {
            ...stock,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            ltp: newLtp,
            change: newChange,
            oneMinChange: newOneMinChange,
            relVolume: parseFloat(
              (stock.relVolume + (Math.random() - 0.5) * 0.1).toFixed(2)
            ),
          };
        });

        return updatedStocks;
      });
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const handleRowClick = (stock: Stock) => {
    setSelectedStock(stock);
  };
  
  const handleSheetClose = () => {
    setSelectedStock(null);
  };

  return (
     <Card>
      <CardHeader>
        <CardTitle className="font-headline">All Stocks</CardTitle>
        <CardDescription>
            A comprehensive list of all monitored stocks. Data refreshes every 10
            seconds.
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
              {stocks.map((stock) => {
                const isShortlisted = shortlistedStocks.some(s => s.id === stock.id);
                return (
                  <TableRow
                    key={stock.id}
                    className={cn(
                      "cursor-pointer",
                       stock.oneMinChange >= 0.95 && "bg-yellow-100 dark:bg-yellow-900/50"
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
                        <Bookmark className={cn("h-4 w-4", isShortlisted ? "fill-primary text-primary" : "text-muted-foreground")} />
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
                )
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
      <StockDetailSheet stock={selectedStock} isOpen={!!selectedStock} onClose={handleSheetClose} />
    </Card>
  );
}
