import { createContext, useState, useEffect, useContext } from "react";
import { loadProgram } from "@/entities/program/model";

export const ProgramCtx = createContext({
  program: null,
  error: null,
});

export function ProgramProvider({ children }) {
  const [t, n] = useState(null),
    [r, s] = useState(null);
  useEffect(() => {
    loadProgram()
      .then(n)
      .catch((l) => s(String(l?.message ?? l)));
  }, []);
  return (
    <ProgramCtx.Provider
      value={{
        program: t,
        error: r,
      }}
    >
      {children}
    </ProgramCtx.Provider>
  );
}

export const useProgram = () => useContext(ProgramCtx);
