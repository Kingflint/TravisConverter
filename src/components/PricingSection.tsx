import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";

export const PricingSection = () => {
  const plans = [
    {
      name: "Basic",
      price: "$12.99",
      period: "/Month (cancel any time)",
      features: [
        "1,500 conversion minutes/month",
        "1.5 GB maximum file size",
        "High priority",
        "CPU-based video encoding",
        "100% Money Back Guarantee"
      ]
    },
    {
      name: "Standard",
      price: "$24.99",
      period: "/Month (cancel any time)",
      features: [
        "2,000 conversion minutes/month",
        "2 GB maximum file size",
        "Highest priority",
        "CPU-based video encoding",
        "100% Money Back Guarantee"
      ]
    },
    {
      name: "Pro",
      price: "$29.99",
      period: "/Month (cancel any time)",
      popular: true,
      features: [
        "4,000 conversion minutes/month",
        "5 GB maximum file size",
        "Highest priority",
        "GPU/CPU-based video encoding",
        "100% Money Back Guarantee"
      ]
    },
    {
      name: "Scale",
      price: "On-Demand",
      period: "Best Value for Power Users",
      features: [
        "Up to 1M conversion mins/month",
        "Up to 20 GB max file size",
        "Highest priority",
        "GPU/CPU-based video encoding",
        "100% Money Back Guarantee"
      ]
    }
  ];

  const allPlanFeatures = [
    "100 conversions at a time",
    "Can merge 100 files at a time",
    "Use for Web and API",
    "No Ads"
  ];

  return (
    <section className="py-16 bg-gradient-subtle">
      <div className="container px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">Convert more for less</h2>
          <p className="text-xl text-muted-foreground">
            Quickly convert large files in blazing fast speeds.
          </p>
          
          <div className="flex justify-center items-center space-x-4 mt-8">
            <span className="text-sm">Monthly</span>
            <Button variant="outline" size="sm">Yearly</Button>
            <Badge variant="secondary" className="bg-primary/10 text-primary">
              Get 2 months free
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {plans.map((plan, index) => (
            <Card key={index} className={`relative ${plan.popular ? 'border-primary shadow-elegant' : ''}`}>
              {plan.popular && (
                <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-primary">
                  Popular
                </Badge>
              )}
              <CardHeader className="text-center">
                <CardTitle className="text-lg">{plan.name}</CardTitle>
                <div className="mt-4">
                  <span className="text-3xl font-bold">{plan.price}</span>
                </div>
                <p className="text-sm text-muted-foreground">{plan.period}</p>
                <Button className={`mt-4 ${plan.popular ? 'bg-primary' : ''}`}>
                  Get Started
                </Button>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start space-x-2">
                      <Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="text-center">In All Paid Plans</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {allPlanFeatures.map((feature, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <Check className="w-4 h-4 text-primary" />
                  <span className="text-sm">{feature}</span>
                </div>
              ))}
            </div>
            
            <div className="mt-8 pt-6 border-t">
              <h4 className="font-semibold mb-4">Payments are secured with</h4>
              <div className="flex items-center justify-center space-x-6 text-muted-foreground">
                <span>💳 Stripe</span>
                <span>🏦 PayPal</span>
                <span>🔒 SSL Encrypted</span>
              </div>
            </div>
            
            <div className="mt-8 pt-6 border-t text-center">
              <p className="text-sm text-muted-foreground mb-4">
                Trusted and valued by some of the biggest brands
              </p>
              <div className="flex items-center justify-center space-x-8 opacity-60">
                <span>Google</span>
                <span>Microsoft</span>
                <span>Amazon</span>
                <span>Netflix</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};