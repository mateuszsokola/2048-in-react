import { act, fireEvent, render } from "@testing-library/react";
import GameProvider from "@/context/game-context";
import Board from "@/components/board";
import Score from "@/components/score";
import { mergeAnimationDuration } from "@/constants";

describe("GameProvider", () => {
  describe("startGame", () => {
    it("should start the game with two tiles", () => {
      const { container } = render(
        <GameProvider>
          <Board />
        </GameProvider>,
      );

      expect(container.querySelectorAll(".tile")).toHaveLength(2);
    });
  });

  describe("getTiles", () => {
    it("should return tiles", () => {
      const { container } = render(
        <GameProvider>
          <Board />
        </GameProvider>,
      );

      expect(container.querySelectorAll(".tile")).toHaveLength(2);
    });
  });

  describe("moveTiles", () => {
    it("should move tiles and merge them together", () => {
      const { container } = render(
        <GameProvider>
          <Board />
        </GameProvider>,
      );

      expect(container.querySelectorAll(".tile4")).toHaveLength(0);
      expect(container.querySelectorAll(".tile2")).toHaveLength(2);

      fireEvent.keyDown(container, {
        key: "ArrowUp",
        code: "ArrowUp",
      });

      expect(container.querySelectorAll(".tile4")).toHaveLength(1);
      expect(container.querySelectorAll(".tile2")).toHaveLength(1);
    });
  });

  describe("moving before the previous move has settled", () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it("should ignore the move and accept it after the clean up", () => {
      const { container } = render(
        <GameProvider>
          <Board />
        </GameProvider>,
      );

      fireEvent.keyDown(container, { code: "ArrowUp" });
      expect(container.querySelectorAll(".tile4")).toHaveLength(1);

      // The clock passes any throttle, but the clean up timer has not fired yet.
      jest.setSystemTime(Date.now() + mergeAnimationDuration * 10);
      fireEvent.keyDown(container, { code: "ArrowDown" });

      const mergedTile = container.querySelector<HTMLElement>(".tile4");
      expect(mergedTile).toHaveStyle({ top: "0px" });

      act(() => {
        jest.advanceTimersByTime(mergeAnimationDuration);
      });
      expect(container.querySelectorAll(".tile")).toHaveLength(2);

      jest.setSystemTime(Date.now() + mergeAnimationDuration * 10);
      fireEvent.keyDown(container, { code: "ArrowDown" });
      expect(mergedTile).not.toHaveStyle({ top: "0px" });
    });
  });

  describe("score", () => {
    it("should return score", () => {
      const { container } = render(
        <GameProvider>
          <Score />
          <Board />
        </GameProvider>,
      );

      expect(container.querySelector(".score > div")?.textContent).toEqual("0");
    });

    it("should refresh score after move", () => {
      const { container } = render(
        <GameProvider>
          <Score />
          <Board />
        </GameProvider>,
      );

      expect(container.querySelector(".score > div")?.textContent).toEqual("0");

      fireEvent.keyDown(container, {
        key: "ArrowUp",
        code: "ArrowUp",
      });

      expect(container.querySelector(".score > div")?.textContent).toEqual("4");
    });
  });
});
