import React, { act } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import api from "./api/client";

jest.mock(
  "react-router-dom",
  () => ({
    BrowserRouter: ({ children }) => <div>{children}</div>,
    Routes: ({ children }) => <div>{children}</div>,
    Route: ({ path, element }) => (path === "/" ? element : null),
    Link: ({ to, children, ...rest }) => (
      <a href={to} {...rest}>
        {children}
      </a>
    ),
    Navigate: () => null,
    useLocation: () => ({ pathname: "/", state: null }),
    useNavigate: () => jest.fn(),
  }),
  { virtual: true }
);

jest.mock("./api/client", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

test("renders CarePulse brand and hero heading", async () => {
  api.get.mockResolvedValue({ data: [] });

  const container = document.createElement("div");
  document.body.appendChild(container);
  let root;

  await act(async () => {
    root = createRoot(container);
    root.render(<App />);
  });

  expect(container.textContent).toContain("CarePulse");
  expect(container.textContent).toContain("conflict-free medical appointments");

  await act(async () => {
    root.unmount();
  });
  container.remove();
});
