import {afterEach, describe, expect, it} from "vitest";
import {cleanup, render, screen} from "@testing-library/react";
import {MemoryRouter} from "react-router-dom";

import OnlineCourses from "./OnlineCourses";
import {onlineCourses} from "../data/onlineCourses";

afterEach(cleanup);

const renderSection = () =>
  render(
    <MemoryRouter>
      <OnlineCourses />
    </MemoryRouter>,
  );

describe("OnlineCourses", () => {
  it("states the certificate offer in the section heading and copy", () => {
    renderSection();

    expect(
      screen.getByRole("heading", {level: 2, name: "Online Courses with Certificate"}),
    ).toBeTruthy();
    expect(
      screen.getAllByText("Program certificate on completion", {selector: "li"}),
    ).toHaveLength(onlineCourses.length);
  });

  it("links every featured course to its program page", () => {
    renderSection();

    for (const course of onlineCourses) {
      const link = screen.getByRole("link", {
        name: `Explore ${course.title}`,
      });
      expect(link.getAttribute("href")).toBe(`/programs/${course.id}`);
    }
  });
});
