import React from "react";
import { Block } from "./Block";
import "./index.scss";

function App() {
  const [fromCurrency, setFromCurrency] = React.useState("RUB");
  const [toCurrency, setToCurrency] = React.useState("USD");
  const [fromPrice, setFromPrice] = React.useState(0);
  const [toPrice, setToPrice] = React.useState(0);

  const ratesRef = React.useRef({});

  React.useEffect(() => {
    fetch("https://www.cbr-xml-daily.ru/daily_json.js")
      .then((res) => res.json())
      .then((json) => {
        ratesRef.current = json.Valute;
        onChangeToPrice(1);
      })
      .catch((err) => {
        console.warn(err);
        alert("Не удалось получить информацию");
      });
  }, []);

  const convertCurrency = (from, to, amount) => {
    if (from === to) return amount;

    // RUB -> Валюта
    if (from === "RUB") {
      const rate = ratesRef.current[to];
      return rate ? amount / rate.Value : 0;
    }

    // Валюта -> RUB
    if (to === "RUB") {
      const rate = ratesRef.current[from];
      return rate ? amount * rate.Value : 0;
    }

    // Валюта -> Валюта (через RUB)
    const fromRate = ratesRef.current[from]?.Value || 1;
    const toRate = ratesRef.current[to]?.Value || 1;
    return (amount * fromRate) / toRate;
  };

  const onChangeFromPrice = (value) => {
    const result = convertCurrency(fromCurrency, toCurrency, value);
    setFromPrice(value);
    setToPrice(result.toFixed(2)); 
  };

  const onChangeToPrice = (value) => {
    const result = convertCurrency(toCurrency, fromCurrency, value);
    setToPrice(value);
    setFromPrice(parseFloat(result.toFixed(2)));
  };

  
  React.useEffect(() => {
    if (Object.keys(ratesRef.current).length > 0) {
      onChangeFromPrice(fromPrice);
    }
  }, [fromCurrency, toCurrency]);

  return (
    <div className="App">
      <Block
        value={fromPrice}
        currency={fromCurrency}
        onChangeCurrency={setFromCurrency}
        onChangeValue={onChangeFromPrice}
      />
      <Block
        value={toPrice}
        currency={toCurrency}
        onChangeCurrency={setToCurrency}
        onChangeValue={onChangeToPrice}
      />
    </div>
  );
}

export default App;