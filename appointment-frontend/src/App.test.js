import { render, screen } from "@testing-library/react";
import App from "./App";

test("renders healthcare home page heading", () => {
  render(<App />);
  const headingElement = screen.getByText(/Welcome to Our Healthcare System/i);
  expect(headingElement).toBeInTheDocument();
});
