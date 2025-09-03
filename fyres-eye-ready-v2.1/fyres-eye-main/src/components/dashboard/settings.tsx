"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { runStockAlerts } from "@/app/actions";
import type { StockAlertsInput } from "@/ai/flows/stock-alerts";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

const logic1 = `([0] 1 minute Volume * [0] 1 minute Close) > 40000000 AND
[0] 1 minute Volume > [-1] 1 minute SMA(Volume, 2000) * 30`;

const logic2 = `([0] 1 minute Volume * [0] 1 minute Close) > 80000000 AND
[0] 1 minute Volume > [-1] 1 minute SMA(Volume, 500) * 10`;

const FormSchema = z.object({
  email: z.string().email({
    message: "Please enter a valid email address.",
  }),
  logic1: z.boolean().default(false),
  logic2: z.boolean().default(false),
  customLogic: z.string().optional(),
});

export default function Settings() {
  const { toast } = useToast();

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      email: "",
      logic1: true,
      logic2: false,
      customLogic: "",
    },
  });

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    toast({
      title: "Processing Alert Request",
      description: "Your request is being processed by our AI analyst.",
    });

    try {
      const activeLogics = [];
      if (data.logic1) activeLogics.push(`(${logic1})`);
      if (data.logic2) activeLogics.push(`(${logic2})`);
      if (data.customLogic) activeLogics.push(`(${data.customLogic})`);

      if (activeLogics.length === 0) {
        toast({
          title: "No Logic Selected",
          description: "Please select at least one scanner logic or provide a custom one.",
          variant: "destructive",
        });
        return;
      }
      
      const combinedLogic = activeLogics.join(" OR ");

      const mockStockData = JSON.stringify({
        symbol: "RELIANCE",
        ltp: 2800,
        volume: 5000000,
        close: 2800,
      });

      const input: StockAlertsInput = {
        stockData: mockStockData,
        logic: combinedLogic,
        email: data.email,
      };

      const result = await runStockAlerts(input);

      toast({
        title: result.alertSent ? "AI Alert Triggered!" : "AI Alert Not Triggered",
        description: result.reason,
        variant: result.alertSent ? "default" : "destructive",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "An error occurred while setting up the alert.",
        variant: "destructive",
      });
    }
  }

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Scanner & Alert Settings</CardTitle>
          <CardDescription>
            Customize your scanner logic and email alerts.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <Card className="p-6">
                 <CardTitle className="text-lg font-headline">Scanning Logic</CardTitle>
                 <CardDescription className="mb-4">
                    Customize the logic used to screen stocks. Scanners can be combined.
                </CardDescription>
                <FormItem>
                  <div className="flex flex-col space-y-2 md:flex-row md:space-x-4 md:space-y-0 py-2">
                    <FormField
                      control={form.control}
                      name="logic1"
                      render={({ field }) => (
                        <div className="flex items-center space-x-2 rounded-md border p-4 flex-1">
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            id="logic1"
                          />
                          <div className="grid gap-1.5 leading-none">
                            <Label htmlFor="logic1">Scanner Logic 1</Label>
                            <p className="text-xs text-muted-foreground font-mono bg-muted p-2 rounded-md">{logic1}</p>
                          </div>
                        </div>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="logic2"
                      render={({ field }) => (
                        <div className="flex items-center space-x-2 rounded-md border p-4 flex-1">
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            id="logic2"
                          />
                          <div className="grid gap-1.5 leading-none">
                            <Label htmlFor="logic2">Scanner Logic 2</Label>
                            <p className="text-xs text-muted-foreground font-mono bg-muted p-2 rounded-md">{logic2}</p>
                          </div>
                        </div>
                      )}
                    />
                  </div>
                </FormItem>

                <FormField
                  control={form.control}
                  name="customLogic"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Custom Logic</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Enter your custom scanning logic here... e.g. ([0] 1 minute Close > [0] 1 minute Open)"
                          className="min-h-[100px] font-mono"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        This logic will be applied to real-time stock data. It will be combined with the selected scanners above.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </Card>

              <Card className="p-6">
                <CardTitle className="text-lg font-headline">Alerts</CardTitle>
                <CardDescription className="mb-4">
                    Set up email alerts for your scanner results.
                </CardDescription>
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Alert Email</FormLabel>
                      <FormControl>
                        <Input placeholder="you@example.com" {...field} />
                      </FormControl>
                      <FormDescription>
                        Email address to receive AI-powered alerts.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </Card>
              
              <Button type="submit">Save and Activate Alerts</Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
