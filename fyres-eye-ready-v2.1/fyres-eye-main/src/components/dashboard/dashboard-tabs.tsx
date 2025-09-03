
"use client";

import { useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import ScannedStocks from "./scanned-stocks";
import AllStocks from "./all-stocks";
import Settings from "./settings";
import ShortlistedStocks from "./shortlisted-stocks";
import type { Stock } from "@/lib/types";
import { Settings as SettingsIcon } from "lucide-react";

export default function DashboardTabs() {
  const [activeTab, setActiveTab] = useState("scanned");
  const [shortlistedStocks, setShortlistedStocks] = useState<Stock[]>([]);

  const handleToggleShortlist = (stock: Stock) => {
    setShortlistedStocks((prev) => {
      const isShortlisted = prev.some((s) => s.id === stock.id);
      if (isShortlisted) {
        return prev.filter((s) => s.id !== stock.id);
      } else {
        return [...prev, stock];
      }
    });
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value);
  };

  return (
    <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
      <TabsList className="grid w-full grid-cols-4">
        <TabsTrigger value="scanned">Scanned</TabsTrigger>
        <TabsTrigger value="shortlisted">Shortlisted</TabsTrigger>
        <TabsTrigger value="all-stocks">All Stocks</TabsTrigger>
        <TabsTrigger value="settings">
          <SettingsIcon className="mr-2 h-4 w-4" />
          Settings
        </TabsTrigger>
      </TabsList>
      <TabsContent value="settings">
        <Settings />
      </TabsContent>
      <TabsContent value="scanned">
        <ScannedStocks
          onToggleShortlist={handleToggleShortlist}
          shortlistedStocks={shortlistedStocks}
        />
      </TabsContent>
      <TabsContent value="all-stocks">
        <AllStocks
          onToggleShortlist={handleToggleShortlist}
          shortlistedStocks={shortlistedStocks}
        />
      </TabsContent>
      <TabsContent value="shortlisted">
        <ShortlistedStocks
          stocks={shortlistedStocks}
          onToggleShortlist={handleToggleShortlist}
        />
      </TabsContent>
    </Tabs>
  );
}
