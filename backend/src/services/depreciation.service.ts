import Decimal from "decimal.js";

interface DepreciationInput {
  purchaseCost: string | number;
  residualValue: string | number;
  usefulLife: number;
  capitalizationDate: Date;
  asOfDate: Date;
  disposalDate?: Date;
}

export function calculateDepreciation(
  input: DepreciationInput
) {
  const cost = new Decimal(input.purchaseCost);
  const residual = new Decimal(input.residualValue);

  if (
    !cost.isFinite() ||
    !residual.isFinite() ||
    cost.lte(0) ||
    residual.lt(0) ||
    residual.gt(cost) ||
    !Number.isInteger(input.usefulLife) ||
    input.usefulLife <= 0
  ) {
    throw new Error("Invalid asset financial details");
  }

  const startDate = new Date(input.capitalizationDate);

  const endDate = input.disposalDate
    ? new Date(
        Math.min(
          input.asOfDate.getTime(),
          input.disposalDate.getTime()
        )
      )
    : new Date(input.asOfDate);

  if (
    !Number.isFinite(startDate.getTime()) ||
    !Number.isFinite(endDate.getTime())
  ) {
    throw new Error("Invalid depreciation dates");
  }

  let elapsedMonths =
    (endDate.getUTCFullYear() -
      startDate.getUTCFullYear()) * 12 +
    endDate.getUTCMonth() -
    startDate.getUTCMonth();

  if (
    endDate.getUTCDate() <
    startDate.getUTCDate()
  ) {
    elapsedMonths--;
  }

  const totalMonths = input.usefulLife * 12;

  elapsedMonths = Math.max(
    0,
    Math.min(elapsedMonths, totalMonths)
  );

  const depreciableAmount = cost.minus(residual);

  const annualDepreciation =
    depreciableAmount.div(input.usefulLife);

  const monthlyDepreciation =
    depreciableAmount.div(totalMonths);

  const accumulatedDepreciation = Decimal.min(
    depreciableAmount,
    monthlyDepreciation.mul(elapsedMonths)
  ).toDecimalPlaces(2);

  const netBookValue = cost.minus(
    accumulatedDepreciation
  );

  return {
    purchaseCost: cost.toFixed(2),
    residualValue: residual.toFixed(2),
    depreciableAmount: depreciableAmount.toFixed(2),
    annualDepreciation: annualDepreciation.toFixed(2),
    monthlyDepreciation: monthlyDepreciation.toFixed(2),
    accumulatedDepreciation:
      accumulatedDepreciation.toFixed(2),
    netBookValue: netBookValue.toFixed(2),
    elapsedMonths,
    totalMonths,
    remainingMonths: totalMonths - elapsedMonths,
  };
}