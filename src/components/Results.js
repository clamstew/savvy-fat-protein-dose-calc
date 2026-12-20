import styled from "@emotion/styled";
import { Button } from "./Button";
import { InputWrapper } from "./InputWrapper";

const ResultsSectionWrapper = styled.div(
  ({ allInputsHaveData, hasRunOnce }) => {
    const fadeOut = {
      visibility: "hidden",
      opacity: 0,
      transition: "visibility 0s 0.3s, opacity 0.3s ease-in-out",
    };

    const fadeIn = {
      visibility: "visible",
      opacity: 1,
      transition: "opacity 0.3s ease-in-out",
    };

    let styles = {
      ...fadeOut,
      maxWidth: 600,
      margin: "0 auto",
    };

    if (hasRunOnce && allInputsHaveData) {
      styles = { ...fadeIn, maxWidth: 600, margin: "0 auto" };
    }

    if (hasRunOnce && !allInputsHaveData) {
      styles = { ...fadeOut, maxWidth: 600, margin: "0 auto" };
    }

    return styles;
  }
);

const OutputText = styled.div(({ darkMode }) => {
  const styles = {
    fontSize: 24,
    borderBottom: "1px solid #000",
    padding: "10px 24px",
  };

  if (darkMode) {
    styles.borderBottom = "1px solid #FFF";
  }

  return styles;
});

const OutputValue = styled.span({
  display: "inline-block",
  float: "right",
  fontWeight: 800,
});

/**
 * Displays derived Warsaw / Pankowska fat–protein bolus results.
 *
 * Props (see `src/business-logic.js` for formulas and units):
 * - fatProteinUnit — total kilocalories from fat + protein (raw FPU energy)
 * - ckal — 100-kcal Fat–Protein Units (FPU count)
 * - carbConversion — carbohydrate-equivalent grams
 * - insulinDose — rapid-acting insulin units for the fat/protein portion
 * - duration — suggested extended-bolus length in hours
 *
 * Visible labels ("FPU", "ckal", etc.) are intentionally unchanged; clarifying
 * UI copy is out of scope for issue #2 (comments/docs only).
 */
export const ResultsViewer = ({
  darkMode,
  hasRunOnce,
  allInputsHaveData,
  clearInputs,
  // derived values (terminology spelled out in the JSDoc above)
  fatProteinUnit,
  ckal,
  carbConversion,
  insulinDose,
  duration,
}) => {
  return (
    <ResultsSectionWrapper
      hasRunOnce={hasRunOnce}
      allInputsHaveData={allInputsHaveData}
    >
      {/* FPU: total kcal from fat (9 kcal/g) + protein (4 kcal/g) */}
      <OutputText darkMode={darkMode}>
        FPU<OutputValue>{fatProteinUnit}</OutputValue>
      </OutputText>
      {/* ckal: Fat–Protein Units as 100-kcal blocks (Warsaw / Pankowska) */}
      <OutputText darkMode={darkMode}>
        ckal<OutputValue>{ckal}</OutputValue>
      </OutputText>
      {/* Carbohydrate-equivalent grams (10 g per 100 kcal FPU) */}
      <OutputText darkMode={darkMode}>
        Carb conversion<OutputValue>{carbConversion}</OutputValue>
      </OutputText>
      {/* Rapid-acting insulin dose in units (carbConversion / ICR) */}
      <OutputText darkMode={darkMode}>
        Insulin Dose<OutputValue>{insulinDose}</OutputValue>
      </OutputText>
      {/* Extended-bolus duration in hours, tiered by ckal */}
      <OutputText darkMode={darkMode}>
        Duration<OutputValue>{duration}</OutputValue>
      </OutputText>

      <InputWrapper>
        <Button onClick={clearInputs} darkMode={darkMode}>
          Clear
        </Button>
      </InputWrapper>
    </ResultsSectionWrapper>
  );
};
