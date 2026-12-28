
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import LoginPage from "../pages/LoginPage";

const mocks = vi.hoisted(() => ({
  login: vi.fn(),
}));

vi.mock("../auth/AuthContext", () => ({
  useAuth: () => ({
    login: mocks.login,
  }),
}));

function renderLoginPage() {
  const user = userEvent.setup();

  const result = render(
    <MemoryRouter initialEntries={["/login"]}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<h1>صفحه اصلی</h1>} />
      </Routes>
    </MemoryRouter>
  );

  return { ...result, user };
}

describe("LoginPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("renders login form correctly", () => {
    renderLoginPage();

    expect(
      screen.getByRole("heading", { name: "ورود کارکنان" })
    ).toBeInTheDocument();

    expect(screen.getByLabelText("نام کاربری")).toBeInTheDocument();
    expect(screen.getByLabelText("رمز عبور")).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "ورود" })
    ).toBeInTheDocument();
  });

  it("logs in successfully and navigates to home page", async () => {
    mocks.login.mockResolvedValue(undefined);

    const { user } = renderLoginPage();

    await user.type(screen.getByLabelText("نام کاربری"), "  sajad  ");
    await user.type(screen.getByLabelText("رمز عبور"), "123456");
    await user.click(screen.getByRole("button", { name: "ورود" }));

    expect(mocks.login).toHaveBeenCalledWith("sajad", "123456");

    expect(
      await screen.findByRole("heading", { name: "صفحه اصلی" })
    ).toBeInTheDocument();
  });

  it("displays server error when login fails", async () => {
    mocks.login.mockRejectedValue({
      response: {
        data: {
          detail: "نام کاربری یا رمز عبور اشتباه است",
        },
      },
    });

    const { user } = renderLoginPage();

    await user.type(screen.getByLabelText("نام کاربری"), "sajad");
    await user.type(screen.getByLabelText("رمز عبور"), "wrong-password");
    await user.click(screen.getByRole("button", { name: "ورود" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "نام کاربری یا رمز عبور اشتباه است"
    );
  });

  it("displays validation error from server", async () => {
    mocks.login.mockRejectedValue({
      response: {
        data: {
          detail: [
            {
              msg: "Field is required",
            },
          ],
        },
      },
    });

    const { user } = renderLoginPage();

    await user.type(screen.getByLabelText("نام کاربری"), "sajad");
    await user.type(screen.getByLabelText("رمز عبور"), "123456");
    await user.click(screen.getByRole("button", { name: "ورود" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Field is required"
    );
  });

  it("displays default error for unknown server error", async () => {
    mocks.login.mockRejectedValue(new Error("Network Error"));

    const { user } = renderLoginPage();

    await user.type(screen.getByLabelText("نام کاربری"), "sajad");
    await user.type(screen.getByLabelText("رمز عبور"), "123456");
    await user.click(screen.getByRole("button", { name: "ورود" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "نام کاربری یا رمز عبور اشتباه است."
    );
  });

  it("disables the button while login is in progress", async () => {
    let resolveLogin!: () => void;

    mocks.login.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          resolveLogin = resolve;
        })
    );

    const { user } = renderLoginPage();

    await user.type(screen.getByLabelText("نام کاربری"), "sajad");
    await user.type(screen.getByLabelText("رمز عبور"), "123456");
    await user.click(screen.getByRole("button", { name: "ورود" }));

    const loadingButton = screen.getByRole("button", {
      name: "در حال ورود...",
    });

    expect(loadingButton).toBeDisabled();
    expect(screen.getByLabelText("نام کاربری")).toBeDisabled();
    expect(screen.getByLabelText("رمز عبور")).toBeDisabled();

    resolveLogin();

    expect(
      await screen.findByRole("heading", { name: "صفحه اصلی" })
    ).toBeInTheDocument();
  });
});
