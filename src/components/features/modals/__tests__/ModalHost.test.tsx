import { describe, it, expect, vi, afterEach, beforeEach, type Mock } from "vitest";
import { render, screen, fireEvent, act, cleanup } from "@testing-library/react";
import {
  Outlet,
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { ModalHost } from "@/components/features/modals/ModalHost";
import {
  legacyReviewRedirectSlug,
  validateModalSearch,
} from "@/components/features/modals/modalSearch";
import { requestModal } from "@/components/features/modals/modalRequests";

type MockModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onExitComplete?: () => void;
};

vi.mock("@/components/features/certificates/CertModal", () => ({
  CertModal: ({
    cert,
    title,
    isOpen,
    onClose,
    onExitComplete,
  }: MockModalProps & {
    cert: string;
    title: string;
  }) => (
    <div data-testid="cert-modal" data-open={String(isOpen)} data-src={cert}>
      <span>{title}</span>
      <button onClick={onClose}>Cerrar certificado</button>
      <button onClick={onExitComplete}>Fin de salida</button>
    </div>
  ),
}));

async function renderHost(initialEntry = "/") {
  const rootRoute = createRootRoute({ component: () => <Outlet /> });
  const indexRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/",
    validateSearch: validateModalSearch,
    component: ModalHost,
  });
  const history = createMemoryHistory({ initialEntries: [initialEntry] });
  const router = createRouter({ routeTree: rootRoute.addChildren([indexRoute]), history });
  await act(async () => {
    render(<RouterProvider router={router} />);
    await router.load();
  });
  return { router, history };
}

describe("legacyReviewRedirectSlug", () => {
  it("sends old links of a reviewed certificate to its page", () => {
    expect(legacyReviewRedirectSlug({ cert: "sal1" })).toBe("sal1");
    expect(legacyReviewRedirectSlug({ cert: "sy0-701" })).toBe("security-plus");
  });

  it("leaves the other certificates in the window", () => {
    expect(legacyReviewRedirectSlug({ cert: "google" })).toBeUndefined();
    expect(legacyReviewRedirectSlug({})).toBeUndefined();
  });
});

describe("ModalHost", () => {
  afterEach(() => {
    cleanup();
  });

  it("opens the certificate named by ?cert= on load", async () => {
    await renderHost("/?cert=google");

    const modal = await screen.findByTestId("cert-modal");
    expect(modal).toHaveAttribute("data-open", "true");
    expect(modal).toHaveAttribute("data-src", "/certs/Google Cybersecurity Certificate.webp");
    expect(screen.getByText("Google Cybersecurity")).toBeInTheDocument();
  });

  it("ignores unknown ids from the URL", async () => {
    await renderHost("/?cert=nope&writeup=LAB_001");

    expect(screen.queryByTestId("cert-modal")).toBeNull();
  });

  it("pushes a history entry on request and closes with Back", async () => {
    const { router, history } = await renderHost("/");

    await act(() => {
      requestModal({ type: "cert", id: "google" });
      return Promise.resolve();
    });

    expect(router.state.location.search).toEqual({ cert: "google" });
    expect(await screen.findByTestId("cert-modal")).toHaveAttribute("data-open", "true");
    expect(history.length).toBe(2);

    await act(() => {
      fireEvent.click(screen.getByText("Cerrar certificado"));
      return Promise.resolve();
    });

    expect(router.state.location.search).toEqual({});
    expect(screen.getByTestId("cert-modal")).toHaveAttribute("data-open", "false");

    // The modal unmounts only after its exit animation reports completion.
    fireEvent.click(screen.getByText("Fin de salida"));
    expect(screen.queryByTestId("cert-modal")).toBeNull();
  });

  it("replaces the URL when closing a modal reached by a shared link", async () => {
    const { router, history } = await renderHost("/?cert=google");
    await screen.findByTestId("cert-modal");

    await act(() => {
      fireEvent.click(screen.getByText("Cerrar certificado"));
      return Promise.resolve();
    });

    expect(router.state.location.search).toEqual({});
    expect(history.length).toBe(1);
    expect(screen.getByTestId("cert-modal")).toHaveAttribute("data-open", "false");
  });

  describe("with a stale #about hash in the URL", () => {
    let scrollIntoView: Mock<() => void>;
    let anchor: HTMLDivElement;

    beforeEach(() => {
      anchor = document.createElement("div");
      anchor.id = "about";
      scrollIntoView = vi.fn<() => void>();
      anchor.scrollIntoView = scrollIntoView;
      document.body.appendChild(anchor);
      window.history.replaceState(null, "", "#about");
    });

    afterEach(() => {
      anchor.remove();
      window.history.replaceState(null, "", "/");
    });

    it("does not scroll to the hash when opening a modal", async () => {
      const { router } = await renderHost("/#about");
      // The initial load may legitimately scroll to the hash; only modal navigation matters.
      scrollIntoView.mockClear();

      await act(() => {
        requestModal({ type: "cert", id: "google" });
        return Promise.resolve();
      });

      expect(router.state.location.search).toEqual({ cert: "google" });
      expect(scrollIntoView).not.toHaveBeenCalled();
    });

    it("does not scroll to the hash when closing a shared-link modal", async () => {
      const { router } = await renderHost("/?cert=google#about");
      await screen.findByTestId("cert-modal");
      scrollIntoView.mockClear();

      await act(() => {
        fireEvent.click(screen.getByText("Cerrar certificado"));
        return Promise.resolve();
      });

      expect(router.state.location.search).toEqual({});
      expect(scrollIntoView).not.toHaveBeenCalled();
    });
  });
});
