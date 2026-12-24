import { act, fireEvent, render } from "@testing-library/react";
import { useContext } from "react";
import GameProvider, { GameContext } from "@/context/game-context";
import Board from "@/components/board";
import Score from "@/components/score";
import { mergeAnimationDuration } from "@/constants";
import { TileMap } from "@/models/tile";
import { initialState } from "@/reducers/game-reducer";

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
      jest.restoreAllMocks();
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

    it("should keep accepting moves when one is batched with the clean up", () => {
      const { container } = render(
        <GameProvider>
          <Board />
        </GameProvider>,
      );
      const mergedTile = () => container.querySelector<HTMLElement>(".tile4");

      jest.spyOn(Math, "random").mockReturnValue(0.999);

      fireEvent.keyDown(container, { code: "ArrowUp" });

      act(() => {
        jest.advanceTimersByTime(mergeAnimationDuration * 1.1);
        fireEvent.keyDown(container, { code: "ArrowDown" });
      });
      expect(mergedTile()).not.toHaveStyle({ top: "0px" });

      act(() => {
        jest.advanceTimersByTime(mergeAnimationDuration * 2);
      });
      fireEvent.keyDown(container, { code: "ArrowUp" });
      expect(mergedTile()).toHaveStyle({ top: "0px" });
    });
  });

  describe("status", () => {
    const Status = () => <>{useContext(GameContext).status}</>;

    const renderStatus = (values: (number | undefined)[][]) => {
      const tiles: TileMap = {};
      const board = values.map((row, y) =>
        row.map((value, x) => {
          const id = `${x}-${y}`;
          if (value !== undefined) {
            tiles[id] = { id, position: [x, y], value };
          }
          return value === undefined ? undefined : id;
        }),
      ) as string[][];

      jest.replaceProperty(initialState, "board", board);
      jest.replaceProperty(initialState, "tiles", tiles);

      const { container } = render(
        <GameProvider>
          <Status />
        </GameProvider>,
      );
      return container.textContent;
    };

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it("should be lost when the board is full and nothing can merge", () => {
      const status = renderStatus([
        [2, 4, 8, 16],
        [4, 8, 16, 32],
        [8, 16, 32, 64],
        [16, 32, 64, 128],
      ]);

      expect(status).toEqual("lost");
    });

    it.each([
      [
        "bottom row",
        [2, 4, 8, 16],
        [4, 8, 16, 32],
        [8, 16, 32, 64],
        [16, 32, 4, 4],
      ],
      [
        "right column",
        [2, 4, 8, 16],
        [4, 8, 16, 32],
        [8, 16, 32, 4],
        [16, 32, 64, 4],
      ],
      [
        "top row",
        [4, 4, 8, 16],
        [2, 8, 16, 32],
        [8, 16, 32, 64],
        [16, 32, 64, 128],
      ],
      [
        "left column",
        [4, 2, 8, 16],
        [4, 8, 16, 32],
        [8, 16, 32, 64],
        [16, 32, 64, 128],
      ],
    ])("should be ongoing when only the %s can merge", (_, ...values) => {
      expect(renderStatus(values)).toEqual("ongoing");
    });

    it("should be ongoing when only the bottom right cell is empty", () => {
      const status = renderStatus([
        [2, 4, 8, 16],
        [4, 8, 16, 32],
        [8, 16, 32, 64],
        [16, 32, 64, undefined],
      ]);

      expect(status).toEqual("ongoing");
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
