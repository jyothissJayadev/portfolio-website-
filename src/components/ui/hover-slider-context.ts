import * as React from "react";

export interface HoverSliderContextValue {
  activeSlide: number;
  changeSlide: (index: number) => void;
}

export const HoverSliderContext = React.createContext<HoverSliderContextValue | undefined>(undefined);

export function useHoverSliderContext() {
  const context = React.useContext(HoverSliderContext);
  if (context === undefined) {
    throw new Error("useHoverSliderContext must be used within a HoverSlider");
  }
  return context;
}
