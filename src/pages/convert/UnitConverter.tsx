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
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const UnitConverter = () => {
  const { toast } = useToast();
  const location = useLocation();
  const [inputValue, setInputValue] = useState("1");
  const [outputValue, setOutputValue] = useState("0.393701");
  const [inputUnit, setInputUnit] = useState("cm");
  const [outputUnit, setOutputUnit] = useState("in");
  const [selectedCategory, setSelectedCategory] = useState("Length Converter");

  const conversionData = {
    "Length Converter": {
      units: ["mm","cm","m","km","in","ft","yd"],
      conversions: {
        "mm": { "cm": 0.1, "m": 0.001, "km": 1e-6, "in": 0.0393701, "ft": 0.00328084, "yd": 0.00109361 },
        "cm": { "mm": 10, "m": 0.01, "km": 1e-5, "in": 0.393701, "ft": 0.0328084, "yd": 0.0109361 },
        "m": { "mm": 1000, "cm": 100, "km": 0.001, "in": 39.3701, "ft": 3.28084, "yd": 1.09361 },
        "km": { "mm": 1e6, "cm": 1e5, "m": 1000, "in": 39370.1, "ft": 3280.84, "yd": 1093.61 },
        "in": { "mm": 25.4, "cm": 2.54, "m": 0.0254, "km": 2.54e-5, "ft": 0.0833333, "yd": 0.0277778 },
        "ft": { "mm": 304.8, "cm": 30.48, "m": 0.3048, "km": 0.0003048, "in": 12, "yd": 0.333333 },
        "yd": { "mm": 914.4, "cm": 91.44, "m": 0.9144, "km": 0.0009144, "in": 36, "ft": 3 }
      }
    },
    "Weight Converter": {
      units: ["g","kg","lb","oz","ton"],
      conversions: {
        "g": { "kg": 0.001, "lb": 0.00220462, "oz": 0.035274, "ton": 1e-6 },
        "kg": { "g": 1000, "lb": 2.20462, "oz": 35.274, "ton": 0.001 },
        "lb": { "g": 453.592, "kg": 0.453592, "oz": 16, "ton": 0.000453592 },
        "oz": { "g": 28.3495, "kg": 0.0283495, "lb": 0.0625, "ton": 2.83495e-5 },
        "ton": { "g": 1e6, "kg": 1000, "lb": 2204.62, "oz": 35274 }
      }
    },
    "Temperature Converter": {
      units: ["°C","°F","K"],
      conversions: {
        "°C": { "°F": (c:number)=> (c*9/5)+32, "K": (c:number)=> c+273.15 },
        "°F": { "°C": (f:number)=> (f-32)*5/9, "K": (f:number)=> ((f-32)*5/9)+273.15 },
        "K":  { "°C": (k:number)=> k-273.15, "°F": (k:number)=> ((k-273.15)*9/5)+32 }
      }
    },
    "Energy Converter": {
      units: ["J","kJ","cal","kcal","Wh","kWh"],
      conversions: {
        "J": { "kJ": 0.001, "cal": 0.239006, "kcal": 0.000239006, "Wh": 0.000277778, "kWh": 2.77778e-7 },
        "kJ": { "J": 1000, "cal": 239.006, "kcal": 0.239006, "Wh": 0.277778, "kWh": 0.000277778 },
        "cal": { "J": 4.184, "kJ": 0.004184, "kcal": 0.001, "Wh": 0.00116222, "kWh": 1.16222e-6 },
        "kcal": { "J": 4184, "kJ": 4.184, "cal": 1000, "Wh": 1.16222, "kWh": 0.00116222 },
        "Wh": { "J": 3600, "kJ": 3.6, "cal": 860.421, "kcal": 0.860421, "kWh": 0.001 },
        "kWh": { "J": 3.6e6, "kJ": 3600, "cal": 860421, "kcal": 860.421, "Wh": 1000 }
      }
    },
    "Area Converter": {
      units: ["mm²","cm²","m²","km²","in²","ft²","yd²","acre"],
      conversions: {
        "mm²": { "cm²": 0.01, "m²": 1e-6, "km²": 1e-12, "in²": 0.0015500, "ft²": 1.07639e-5, "yd²": 1.19599e-6, "acre": 2.47105e-10 },
        "cm²": { "mm²": 100, "m²": 1e-4, "km²": 1e-10, "in²": 0.155, "ft²": 0.00107639, "yd²": 0.000119599, "acre": 2.47105e-8 },
        "m²":  { "mm²": 1e6, "cm²": 1e4, "km²": 1e-6, "in²": 1550.003, "ft²": 10.7639, "yd²": 1.19599, "acre": 0.000247105 },
        "km²": { "m²": 1e6, "cm²": 1e10, "mm²": 1e12, "in²": 1.55e9, "ft²": 1.076e7, "yd²": 1.196e6, "acre": 247.105 },
        "in²": { "mm²": 645.16, "cm²": 6.4516, "m²": 0.00064516, "km²": 6.4516e-10, "ft²": 0.00694444, "yd²": 0.000771605, "acre": 1.59423e-7 },
        "ft²": { "mm²": 92903.0, "cm²": 929.03, "m²": 0.092903, "km²": 9.2903e-8, "in²": 144, "yd²": 0.111111, "acre": 2.29568e-5 },
        "yd²": { "mm²": 836127.0, "cm²": 8361.27, "m²": 0.836127, "km²": 8.36127e-7, "in²": 1296, "ft²": 9, "acre": 0.000206612 },
        "acre": { "m²": 4046.86, "km²": 0.00404686, "ft²": 43560, "yd²": 4840, "in²": 6.273e6, "cm²": 4.047e7, "mm²": 4.047e9 }
      }
    },
    "Frequency Converter": {
      units: ["Hz","kHz","MHz","GHz"],
      conversions: {
        "Hz": { "kHz": 0.001, "MHz": 1e-6, "GHz": 1e-9 },
        "kHz": { "Hz": 1000, "MHz": 0.001, "GHz": 1e-6 },
        "MHz": { "Hz": 1e6, "kHz": 1000, "GHz": 0.001 },
        "GHz": { "Hz": 1e9, "kHz": 1e6, "MHz": 1000 }
      }
    },
    "Power Converter": {
      units: ["W","kW","MW","hp"],
      conversions: {
        "W": { "kW": 0.001, "MW": 1e-6, "hp": 0.00134102 },
        "kW": { "W": 1000, "MW": 0.001, "hp": 1.34102 },
        "MW": { "W": 1e6, "kW": 1000, "hp": 1341.02 },
        "hp": { "W": 745.7, "kW": 0.7457, "MW": 0.0007457 }
      }
    },
    "Electric Converter": {
      units: ["A","mA"],
      conversions: {
        "A": { "mA": 1000 },
        "mA": { "A": 0.001 }
      }
    },
    "Charge Converter": {
      units: ["C","mC","μC"],
      conversions: {
        "C": { "mC": 1000, "μC": 1e6 },
        "mC": { "C": 0.001, "μC": 1000 },
        "μC": { "C": 1e-6, "mC": 0.001 }
      }
    },
    "Voltage Converter": {
      units: ["V","mV","kV"],
      conversions: {
        "V": { "mV": 1000, "kV": 0.001 },
        "mV": { "V": 0.001, "kV": 1e-6 },
        "kV": { "V": 1000, "mV": 1e6 }
      }
    }
  } as const;

  const categories = Object.keys(conversionData);

  const selectByShortcut = (path: string) => {
    // e.g., /convert/unit/lbs-to-kg /convert/unit/kg-to-lbs /convert/unit/feet-to-meters
    const m = path.match(/\/convert\/unit\/([a-z-]+)$/i);
    if (!m) return;
    const key = m[1];
    const map: Record<string, {cat: keyof typeof conversionData; from: string; to: string}> = {
      "lbs-to-kg": { cat: "Weight Converter", from: "lb", to: "kg" },
      "kg-to-lbs": { cat: "Weight Converter", from: "kg", to: "lb" },
      "feet-to-meters": { cat: "Length Converter", from: "ft", to: "m" },
    };
    const match = map[key];
    if (match) {
      setSelectedCategory(match.cat);
      setInputUnit(match.from);
      setOutputUnit(match.to);
      const res = handleConvert(inputValue, match.from, match.to);
      setOutputValue(res);
    }
  };

  useEffect(() => {
    // Support both /convert/unit-converter and the shortcut routes
    selectByShortcut(location.pathname);
    // Also support query params ?from=lb&to=kg&cat=Weight%20Converter
    const params = new URLSearchParams(location.search);
    const cat = params.get("cat");
    const from = params.get("from");
    const to = params.get("to");
    if (cat && (conversionData as any)[cat]) {
      setSelectedCategory(cat as any);
      if (from) setInputUnit(from);
      if (to) setOutputUnit(to);
      const res = handleConvert(inputValue, from || inputUnit, to || outputUnit);
      setOutputValue(res);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, location.search]);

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
                  <SelectValue placeholder="Select category" />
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