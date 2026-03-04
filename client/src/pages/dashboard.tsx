import { useState } from "react";
import { ProtectedLayout } from "@/components/layout/protected-layout";
import { useTransactions, useUpdateTransactionStatus, useDeleteTransaction } from "@/hooks/use-transactions";
import { format } from "date-fns";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  Download, 
  MoreHorizontal, 
  ArrowUpDown,
  CheckCircle2,
  XCircle,
  Clock,
  RefreshCw
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [methodFilter, setMethodFilter] = useState<string>("ALL");
  const { toast } = useToast();

  const { data: transactions, isLoading, refetch, isRefetching } = useTransactions({
    search: search || undefined,
    status: statusFilter !== "ALL" ? statusFilter as any : undefined,
    paymentMethod: methodFilter !== "ALL" ? methodFilter as any : undefined,
  });

  const updateStatus = useUpdateTransactionStatus();
  const deleteTransaction = useDeleteTransaction();

  const handleStatusChange = (id: string, newStatus: "PENDING" | "PAID" | "FAILED") => {
    updateStatus.mutate({ id, status: newStatus }, {
      onSuccess: () => {
        toast({
          title: "Status Updated",
          description: `Transaction status changed to ${newStatus}.`,
          className: "bg-primary text-primary-foreground border-none",
        });
      },
      onError: () => {
        toast({
          title: "Update Failed",
          description: "Could not update transaction status.",
          variant: "destructive",
        });
      }
    });
  };

  const handleDelete = (id: string) => {
    if (!confirm("Are you sure you want to delete this transaction? This action cannot be undone.")) return;
    
    deleteTransaction.mutate(id, {
      onSuccess: () => {
        toast({
          title: "Transaction Deleted",
          description: "The transaction has been permanently removed.",
          className: "bg-emerald-500 text-white border-none",
        });
      },
      onError: () => {
        toast({
          title: "Delete Failed",
          description: "Could not delete transaction.",
          variant: "destructive",
        });
      }
    });
  };

  const handleExport = () => {
    if (!transactions || transactions.length === 0) return;
    
    const headers = ["ID", "Order ID", "Payment Method", "Amount", "Status", "Created At"];
    const rows = transactions.map(t => [
      t.id, 
      t.orderId, 
      t.paymentMethod, 
      t.amount, 
      t.status, 
      new Date(t.createdAt).toISOString()
    ]);
    
    const csvContent = [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `velvetta_transactions_${format(new Date(), 'yyyyMMdd')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast({
      title: "Export Successful",
      description: "Transaction data has been downloaded.",
    });
  };

  const formatCurrency = (amount: string | number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(Number(amount));
  };

  const StatusBadge = ({ status }: { status: string }) => {
    switch (status) {
      case 'PAID':
        return <Badge className="bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 border-emerald-500/20 no-default-active-elevate"><CheckCircle2 className="w-3 h-3 mr-1" /> Paid</Badge>;
      case 'FAILED':
        return <Badge className="bg-destructive/10 text-destructive hover:bg-destructive/20 border-destructive/20 no-default-active-elevate"><XCircle className="w-3 h-3 mr-1" /> Failed</Badge>;
      case 'PENDING':
      default:
        return <Badge className="bg-amber-500/10 text-amber-600 hover:bg-amber-500/20 border-amber-500/20 no-default-active-elevate"><Clock className="w-3 h-3 mr-1" /> Pending</Badge>;
    }
  };

  return (
    <ProtectedLayout>
      <div className="flex flex-col gap-8 max-w-7xl mx-auto">
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-4xl font-display font-bold text-foreground tracking-tight">Transactions</h1>
            <p className="text-muted-foreground mt-1 text-lg">Manage and monitor all payment flows.</p>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Button 
              variant="outline" 
              size="icon"
              onClick={() => refetch()} 
              disabled={isRefetching}
              className="border-primary/20 text-primary hover:bg-primary/10"
              title="Refresh Data"
            >
              <RefreshCw className={`w-4 h-4 ${isRefetching ? 'animate-spin' : ''}`} />
            </Button>
            <Button 
              onClick={handleExport}
              disabled={!transactions || transactions.length === 0}
              className="w-full sm:w-auto bg-secondary text-secondary-foreground hover:bg-secondary/90 border border-primary/20 shadow-lg shadow-black/5 hover-elevate"
            >
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </div>

        {/* Filters Section - Glassmorphism Card */}
        <div className="glass-panel p-5 rounded-2xl flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input 
              placeholder="Search by Order ID..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 h-12 bg-background/50 border-border/60 focus:border-primary rounded-xl w-full"
            />
          </div>
          
          <div className="flex items-center gap-4 w-full lg:w-auto">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full lg:w-[160px] h-12 bg-background/50 border-border/60 rounded-xl">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Status</SelectItem>
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="PAID">Paid</SelectItem>
                <SelectItem value="FAILED">Failed</SelectItem>
              </SelectContent>
            </Select>

            <Select value={methodFilter} onValueChange={setMethodFilter}>
              <SelectTrigger className="w-full lg:w-[160px] h-12 bg-background/50 border-border/60 rounded-xl">
                <SelectValue placeholder="All Methods" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Methods</SelectItem>
                <SelectItem value="QRIS">QRIS</SelectItem>
                <SelectItem value="VA">Virtual Account</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Table Section */}
        <div className="glass-panel rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-secondary/40">
                <TableRow className="border-b-border/40 hover:bg-transparent">
                  <TableHead className="w-[180px] font-semibold text-foreground py-4">Order ID</TableHead>
                  <TableHead className="font-semibold text-foreground">Date</TableHead>
                  <TableHead className="font-semibold text-foreground">Method</TableHead>
                  <TableHead className="text-right font-semibold text-foreground">Amount</TableHead>
                  <TableHead className="font-semibold text-foreground w-[140px]">Status</TableHead>
                  <TableHead className="text-right w-[80px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i} className="border-b-border/20">
                      <TableCell><div className="h-5 w-24 bg-muted animate-pulse rounded"></div></TableCell>
                      <TableCell><div className="h-5 w-32 bg-muted animate-pulse rounded"></div></TableCell>
                      <TableCell><div className="h-5 w-16 bg-muted animate-pulse rounded"></div></TableCell>
                      <TableCell><div className="h-5 w-24 bg-muted animate-pulse rounded ml-auto"></div></TableCell>
                      <TableCell><div className="h-6 w-20 bg-muted animate-pulse rounded-full"></div></TableCell>
                      <TableCell><div className="h-8 w-8 bg-muted animate-pulse rounded ml-auto"></div></TableCell>
                    </TableRow>
                  ))
                ) : transactions?.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-48 text-center text-muted-foreground">
                      <div className="flex flex-col items-center justify-center">
                        <Search className="w-12 h-12 text-muted mb-4" />
                        <p className="text-lg font-medium">No transactions found</p>
                        <p className="text-sm">Try adjusting your filters or search term.</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  transactions?.map((t) => (
                    <TableRow key={t.id} className="border-b-border/20 hover:bg-muted/30 transition-colors group">
                      <TableCell className="font-mono text-sm font-medium text-foreground">
                        {t.orderId}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {format(new Date(t.createdAt), "MMM d, yyyy • HH:mm")}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-background/50 border-border font-medium">
                          {t.paymentMethod}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {formatCurrency(t.amount)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={t.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-primary/10">
                              <span className="sr-only">Open menu</span>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-[160px] bg-card/95 backdrop-blur-xl border-border/50 shadow-xl">
                            <DropdownMenuLabel className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Change Status</DropdownMenuLabel>
                            <DropdownMenuSeparator className="bg-border/30" />
                            <DropdownMenuItem 
                              className="cursor-pointer text-amber-500 focus:text-amber-600 focus:bg-amber-500/10"
                              disabled={t.status === 'PENDING'}
                              onClick={() => handleStatusChange(t.id, 'PENDING')}
                            >
                              <Clock className="w-4 h-4 mr-2" /> Pending
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="cursor-pointer text-emerald-500 focus:text-emerald-600 focus:bg-emerald-500/10"
                              disabled={t.status === 'PAID'}
                              onClick={() => handleStatusChange(t.id, 'PAID')}
                            >
                              <CheckCircle2 className="w-4 h-4 mr-2" /> Paid
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10"
                              disabled={t.status === 'FAILED'}
                              onClick={() => handleStatusChange(t.id, 'FAILED')}
                            >
                              <XCircle className="w-4 h-4 mr-2" /> Failed
                            </DropdownMenuItem>
                            <DropdownMenuSeparator className="bg-border/30" />
                            <DropdownMenuItem 
                              className="cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10"
                              onClick={() => handleDelete(t.id)}
                            >
                              <XCircle className="w-4 h-4 mr-2" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          
          {transactions && transactions.length > 0 && (
            <div className="bg-secondary/20 p-4 border-t border-border/30 text-sm text-muted-foreground text-center sm:text-left flex justify-between items-center">
              <span>Showing <strong className="text-foreground">{transactions.length}</strong> transactions</span>
            </div>
          )}
        </div>
      </div>
    </ProtectedLayout>
  );
}
