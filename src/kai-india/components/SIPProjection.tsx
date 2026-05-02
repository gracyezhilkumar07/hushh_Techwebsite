import { useState } from "react";

const SIPProjection = () => {
  const [sipInput, setSipInput] = useState("5000");
  const [sipAmount, setSipAmount] = useState(5000);

  const [rateInput, setRateInput] = useState("12");
  const [rate, setRate] = useState(12);

  const calculateCorpus = (years: number) => {
    const months = years * 12;
    const monthlyRate = rate / 100 / 12;

    if (monthlyRate === 0) return sipAmount * months;

    const fv =
      sipAmount *
      (((1 + monthlyRate) ** months - 1) / monthlyRate) *
      (1 + monthlyRate);

    return Math.round(fv);
  };

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 mt-6">
      <h3 className="text-sm text-neutral-400 mb-4">
        Monthly SIP Projection
      </h3>

      {/* INVESTMENT INPUT */}
      <div className="mb-1 text-xs text-neutral-500">
        Monthly Investment (₹)
      </div>
      <input
        type="text"
        value={sipInput}
        inputMode="numeric"
        className="w-full mb-3 px-3 py-2 rounded-md bg-neutral-800 text-white outline-none"
        onChange={(e) => {
          let value = e.target.value.replace(/\D/g, "");

          // remove leading zeros properly
          if (value.length > 1) {
            value = value.replace(/^0+/, "");
          }

          // cap max ₹10,00,000 and min 0
          if (Number(value) > 1000000) value = "1000000";

          setSipInput(value);
          setSipAmount(Number(value) || 0);
        }}
      />

      {/* RETURN INPUT */}
      <div className="mb-1 text-xs text-neutral-500">
        Expected Annual Return (%)
      </div>
      <input
        type="text"
        value={rateInput}
        inputMode="numeric"
        className="w-full mb-4 px-3 py-2 rounded-md bg-neutral-800 text-white outline-none"
        onChange={(e) => {
          let value = e.target.value.replace(/\D/g, "");

          // remove leading zeros
          if (value.length > 1) {
            value = value.replace(/^0+/, "");
          }

          let num = Number(value);

          // enforce bounds (0–30)
          if (num > 30) num = 30;

          // IMPORTANT: sync UI with validated value
          const finalValue = num === 0 && value === "" ? "" : String(num);

          setRateInput(finalValue);
          setRate(num || 0);
        }}
      />

      {/* RESULTS */}
      <div className="grid grid-cols-3 gap-3 text-center">
        {[5, 10, 15].map((year) => (
          <div key={year}>
            <div className="text-green-400 font-semibold text-sm">
              ₹{calculateCorpus(year).toLocaleString("en-IN")}
            </div>
            <div className="text-xs text-neutral-500">
              {year} years
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SIPProjection;