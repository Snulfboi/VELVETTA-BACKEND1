import { useState } from "react";
import { ProtectedLayout } from "@/components/layout/protected-layout";
import { useCreateOrder } from "@/hooks/use-orders";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { QrCode, Building2, Receipt, ArrowRight, Loader2, CheckCircle2 } from "lucide-react";

export default function OrderPage() {
  const [amount, setAmount] = useState<string>("1500000");
  const [paymentMethod, setPaymentMethod] = useState<"QRIS" | "VA">("VA");
  const [productDetails, setProductDetails] = useState<string>("");
  const [servicesDetails, setServicesDetails] = useState<string>("");
  const [createdOrder, setCreatedOrder] = useState<any>(null);
  
  const createOrder = useCreateOrder();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const numAmount = Number(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      toast({ title: "Invalid amount", variant: "destructive" });
      return;
    }

    createOrder.mutate({ 
      paymentMethod, 
      amount: numAmount,
      productDetails,
      servicesDetails
    }, {
      onSuccess: (data) => {
        setCreatedOrder(data);
        toast({
          title: "Order Created",
          description: `Order ${data.orderId} successfully generated.`,
          className: "bg-primary text-primary-foreground border-none",
        });
      },
      onError: (err) => {
        toast({
          title: "Failed",
          description: err.message,
          variant: "destructive",
        });
      }
    });
  };

  const resetForm = () => {
    setCreatedOrder(null);
    setAmount("1500000");
    setProductDetails("");
    setServicesDetails("");
  };

  return (
    <ProtectedLayout>
      <div className="max-w-4xl mx-auto flex flex-col gap-8">
        <div>
          <h1 className="text-4xl font-display font-bold text-foreground tracking-tight">Checkout Simulation</h1>
          <p className="text-muted-foreground mt-1 text-lg">Test the order creation and payment flow.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Form Side */}
          <Card className="glass-panel border-none shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary via-amber-200 to-primary"></div>
            <CardHeader className="pt-8">
              <CardTitle className="text-2xl font-display">New Order</CardTitle>
              <CardDescription>Enter amount and select payment method to generate a transaction.</CardDescription>
            </CardHeader>
            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-8">
                <div className="space-y-3">
                  <Label htmlFor="amount" className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                    Amount (IDR)
                  </Label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">Rp</span>
                    <Input
                      id="amount"
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="pl-12 h-14 text-lg bg-background/50 border-border/60 focus:border-primary focus:ring-primary/20 rounded-xl"
                      placeholder="50000"
                      required
                      min="1"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="productDetails" className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                    Product Details
                  </Label>
                  <Input
                    id="productDetails"
                    value={productDetails}
                    onChange={(e) => setProductDetails(e.target.value)}
                    className="h-12 bg-background/50 border-border/60 focus:border-primary focus:ring-primary/20 rounded-xl"
                    placeholder="e.g. Velvetta Diamond Watch"
                  />
                </div>

                <div className="space-y-3">
                  <Label htmlFor="servicesDetails" className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                    Services Details
                  </Label>
                  <Input
                    id="servicesDetails"
                    value={servicesDetails}
                    onChange={(e) => setServicesDetails(e.target.value)}
                    className="h-12 bg-background/50 border-border/60 focus:border-primary focus:ring-primary/20 rounded-xl"
                    placeholder="e.g. Premium Delivery & Insurance"
                  />
                </div>

                <div className="space-y-4">
                  <Label className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                    Payment Method
                  </Label>
                  <RadioGroup 
                    value={paymentMethod} 
                    onValueChange={(val: "QRIS"|"VA") => setPaymentMethod(val)}
                    className="grid grid-cols-2 gap-4"
                  >
                    <div className="relative">
                      <RadioGroupItem value="VA" id="va" className="peer sr-only" />
                      <Label
                        htmlFor="va"
                        className="flex flex-col items-center justify-center p-6 border-2 border-border/50 rounded-xl cursor-pointer hover:bg-secondary/10 peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 transition-all gap-3"
                      >
                        <Building2 className="w-8 h-8 text-foreground/70 peer-data-[state=checked]:text-primary" />
                        <span className="font-semibold text-center">Virtual Account</span>
                      </Label>
                      {paymentMethod === "VA" && (
                        <div className="absolute top-3 right-3 w-4 h-4 bg-primary rounded-full border-4 border-background shadow-sm"></div>
                      )}
                    </div>
                    
                    <div className="relative">
                      <RadioGroupItem value="QRIS" id="qris" className="peer sr-only" />
                      <Label
                        htmlFor="qris"
                        className="flex flex-col items-center justify-center p-6 border-2 border-border/50 rounded-xl cursor-pointer hover:bg-secondary/10 peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 transition-all gap-3"
                      >
                        <QrCode className="w-8 h-8 text-foreground/70 peer-data-[state=checked]:text-primary" />
                        <span className="font-semibold">QRIS</span>
                      </Label>
                      {paymentMethod === "QRIS" && (
                        <div className="absolute top-3 right-3 w-4 h-4 bg-primary rounded-full border-4 border-background shadow-sm"></div>
                      )}
                    </div>
                  </RadioGroup>
                </div>
              </CardContent>
              <CardFooter className="pb-8 bg-secondary/10 pt-6 mt-4">
                <Button 
                  type="submit" 
                  disabled={createOrder.isPending}
                  className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-primary to-amber-600 hover:from-primary/90 hover:to-amber-600/90 text-primary-foreground rounded-xl shadow-lg shadow-primary/20 hover-elevate border-none"
                >
                  {createOrder.isPending ? (
                    <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Processing...</>
                  ) : (
                    <><Receipt className="mr-2 w-5 h-5" /> Generate Payment</>
                  )}
                </Button>
              </CardFooter>
            </form>
          </Card>

          {/* Result Side */}
          <div className="flex flex-col">
            {createdOrder ? (
              <Card className="glass-panel border-primary/30 shadow-xl shadow-primary/5 flex-1 animate-in fade-in slide-in-from-bottom-8 duration-500">
                <CardHeader className="text-center pb-2 pt-10">
                  <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-500/20">
                    <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                  </div>
                  <CardTitle className="text-2xl font-display text-gradient-gold">Order Generated</CardTitle>
                  <CardDescription>Transaction pending payment.</CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="bg-background/50 rounded-xl p-6 border border-border/50 space-y-4 font-mono text-sm">
                    <div className="flex justify-between items-center pb-4 border-b border-border/50">
                      <span className="text-muted-foreground font-sans uppercase text-xs tracking-wider">Order ID</span>
                      <span className="font-bold text-foreground">{createdOrder.orderId}</span>
                    </div>
                    <div className="flex justify-between items-center pb-4 border-b border-border/50">
                      <span className="text-muted-foreground font-sans uppercase text-xs tracking-wider">Method</span>
                      <span className="font-bold text-foreground">{createdOrder.paymentMethod}</span>
                    </div>
                    <div className="flex justify-between items-center pb-4 border-b border-border/50">
                      <span className="text-muted-foreground font-sans uppercase text-xs tracking-wider">Status</span>
                      <span className="text-amber-500 font-bold bg-amber-500/10 px-2 py-1 rounded">{createdOrder.status}</span>
                    </div>
                    {createdOrder.productDetails && (
                      <div className="flex justify-between items-center pb-4 border-b border-border/50">
                        <span className="text-muted-foreground font-sans uppercase text-xs tracking-wider">Product</span>
                        <span className="font-bold text-foreground">{createdOrder.productDetails}</span>
                      </div>
                    )}
                    {createdOrder.servicesDetails && (
                      <div className="flex justify-between items-center pb-4 border-b border-border/50">
                        <span className="text-muted-foreground font-sans uppercase text-xs tracking-wider">Services</span>
                        <span className="font-bold text-foreground">{createdOrder.servicesDetails}</span>
                      </div>
                    )}
                    <div className="flex justify-between items-center pt-2">
                      <span className="text-muted-foreground font-sans uppercase text-xs tracking-wider">Total</span>
                      <span className="text-xl font-bold text-primary">
                        Rp {Number(createdOrder.amount).toLocaleString('id-ID')}
                      </span>
                    </div>
                  </div>

                  <div className="mt-8 flex justify-center">
                    <Button onClick={resetForm} variant="outline" className="border-primary/30 text-primary hover:bg-primary/10 rounded-xl px-8">
                      Create Another
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="h-full border-2 border-dashed border-border/60 rounded-3xl flex flex-col items-center justify-center p-12 text-center bg-background/30 text-muted-foreground">
                <Receipt className="w-16 h-16 text-border mb-4 opacity-50" />
                <h3 className="text-xl font-display font-medium text-foreground/70 mb-2">Awaiting Generation</h3>
                <p className="max-w-xs">Fill out the form on the left to simulate a customer creating a new order.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </ProtectedLayout>
  );
}
