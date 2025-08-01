import { useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { Breadcrumb } from "@/components/Breadcrumb";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Copy, Calculator } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const UnitConverter = () => {
  const { toast } = useToast();
  const [inputValue, setInputValue] = useState("1");
  const [outputValue, setOutputValue] = useState("0.393701");
  const [inputUnit, setInputUnit] = useState("cm");
  const [outputUnit, setOutputUnit] = useState("in");
  const [selectedCategory, setSelectedCategory] = useState("Length Converter");

  const conversionData = {
    "Length Converter": {
      units: ["cm", "m", "in", "ft", "yd", "km", "mm"],
      conversions: {
        "cm": { "m": 0.01, "in": 0.393701, "ft": 0.0328084, "yd": 0.0109361, "km": 0.00001, "mm": 10 },
        "m": { "cm": 100, "in": 39.3701, "ft": 3.28084, "yd": 1.09361, "km": 0.001, "mm": 1000 },
        "in": { "cm": 2.54, "m": 0.0254, "ft": 0.0833333, "yd": 0.0277778, "km": 0.0000254, "mm": 25.4 },
        "ft": { "cm": 30.48, "m": 0.3048, "in": 12, "yd": 0.333333, "km": 0.0003048, "mm": 304.8 },
        "yd": { "cm": 91.44, "m": 0.9144, "in": 36, "ft": 3, "km": 0.0009144, "mm": 914.4 },
        "km": { "cm": 100000, "m": 1000, "in": 39370.1, "ft": 3280.84, "yd": 1093.61, "mm": 1000000 },
        "mm": { "cm": 0.1, "m": 0.001, "in": 0.0393701, "ft": 0.00328084, "yd": 0.00109361, "km": 0.000001 }
      }
    },
    "Weight Converter": {
      units: ["kg", "g", "lb", "oz", "ton"],
      conversions: {
        "kg": { "g": 1000, "lb": 2.20462, "oz": 35.274, "ton": 0.001 },
        "g": { "kg": 0.001, "lb": 0.00220462, "oz": 0.035274, "ton": 0.000001 },
        "lb": { "kg": 0.453592, "g": 453.592, "oz": 16, "ton": 0.000453592 },
        "oz": { "kg": 0.0283495, "g": 28.3495, "lb": 0.0625, "ton": 0.0000283495 },
        "ton": { "kg": 1000, "g": 1000000, "lb": 2204.62, "oz": 35274 }
      }
    },
    "Temperature Converter": {
      units: ["°C", "°F", "K"],
      conversions: {
        "°C": { "°F": (c: number) => (c * 9/5) + 32, "K": (c: number) => c + 273.15 },
        "°F": { "°C": (f: number) => (f - 32) * 5/9, "K": (f: number) => ((f - 32) * 5/9) + 273.15 },
        "K": { "°C": (k: number) => k - 273.15, "°F": (k: number) => ((k - 273.15) * 9/5) + 32 }
      }
    }
  };

  const categories = Object.keys(conversionData);

  const handleConvert = (value: string, fromUnit: string, toUnit: string) => {
    if (!value || isNaN(Number(value))) return "0";
    
    const numValue = Number(value);
    const currentCategory = conversionData[selectedCategory as keyof typeof conversionData];
    
    if (fromUnit === toUnit) return value;
    
    const conversion = currentCategory.conversions[fromUnit as keyof typeof currentCategory.conversions];
    if (!conversion) return "0";
    
    const conversionFactor = conversion[toUnit as keyof typeof conversion];
    
    if (typeof conversionFactor === 'function') {
      return (conversionFactor as Function)(numValue).toFixed(6);
    } else if (typeof conversionFactor === 'number') {
      return (numValue * conversionFactor).toFixed(6);
    }
    
    return "0";
  };

  const handleInputChange = (value: string) => {
    setInputValue(value);
    const result = handleConvert(value, inputUnit, outputUnit);
    setOutputValue(result);
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    const units = conversionData[category as keyof typeof conversionData].units;
    setInputUnit(units[0]);
    setOutputUnit(units[1]);
    const result = handleConvert(inputValue, units[0], units[1]);
    setOutputValue(result);
  };

  const handleInputUnitChange = (unit: string) => {
    setInputUnit(unit);
    const result = handleConvert(inputValue, unit, outputUnit);
    setOutputValue(result);
  };

  const handleOutputUnitChange = (unit: string) => {
    setOutputUnit(unit);
    const result = handleConvert(inputValue, inputUnit, unit);
    setOutputValue(result);
  };

  const copyFormula = () => {
    const formula = `1 ${inputUnit} = ${handleConvert("1", inputUnit, outputUnit)} ${outputUnit}`;
    navigator.clipboard.writeText(formula);
    toast({
      title: "Formula copied!",
      description: "The conversion formula has been copied to clipboard.",
    });
  };

  const conversionTable = Array.from({ length: 20 }, (_, i) => {
    const input = i + 1;
    const output = handleConvert(input.toString(), inputUnit, outputUnit);
    return { input, output };
  });

  return (
    <div className="min-h-screen bg-background">
      <SEOHead 
        title="Unit Converter - Convert Length, Weight, Temperature Online"
        description="Free online unit converter. Convert between different units of measurement including length, weight, and temperature."
      />
      <Header />
      
      <main>
        <div className="container px-4">
          <Breadcrumb 
            items={[
              { label: "Home", href: "/" },
              { label: "Unit Converter", href: "/convert/unit-converter" }
            ]} 
          />
        </div>
        
        <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Unit Converter</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Convert between different units of measurement
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          {/* Category Selection */}
          <Card className="mb-8">
            <CardContent className="p-6">
              <Select value={selectedCategory} onValueChange={handleCategoryChange}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>{category}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Conversion Interface */}
          <Card className="mb-8">
            <CardContent className="p-8">
              <div className="grid md:grid-cols-2 gap-8 mb-8">
                <div className="text-center">
                  <Input
                    type="number"
                    value={inputValue}
                    onChange={(e) => handleInputChange(e.target.value)}
                    className="text-6xl font-bold text-center border-none bg-transparent text-foreground mb-4"
                    style={{ fontSize: '4rem', height: 'auto', padding: '0.5rem' }}
                  />
                  <Select value={inputUnit} onValueChange={handleInputUnitChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {conversionData[selectedCategory as keyof typeof conversionData].units.map((unit) => (
                        <SelectItem key={unit} value={unit}>{unit}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="text-center">
                  <div className="text-6xl font-bold text-center mb-4 p-2 min-h-[5rem] flex items-center justify-center">
                    {outputValue}
                  </div>
                  <Select value={outputUnit} onValueChange={handleOutputUnitChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {conversionData[selectedCategory as keyof typeof conversionData].units.map((unit) => (
                        <SelectItem key={unit} value={unit}>{unit}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Formula */}
              <div className="bg-muted p-4 rounded-lg mb-6">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm">
                    1 {inputUnit} = {handleConvert("1", inputUnit, outputUnit)} {outputUnit}
                  </span>
                  <Button size="sm" variant="outline" onClick={copyFormula}>
                    <Copy className="w-4 h-4 mr-2" />
                    Copy
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Conversion Table */}
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-4">
                {selectedCategory.replace(' Converter', '')} Conversion Table
              </h3>
              <div className="grid grid-cols-2 gap-4 max-h-96 overflow-y-auto">
                {conversionTable.map((row, index) => (
                  <div key={index} className="flex justify-between py-2 border-b border-muted">
                    <span>{row.input} {inputUnit}</span>
                    <span>{row.output} {outputUnit}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default UnitConverter;