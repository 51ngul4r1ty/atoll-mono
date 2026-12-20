// externals
import React from "react";
import { storiesOf } from "@storybook/react";

// themes
import { themeList } from "../../dist/index.es";

type TokenKind = "color" | "font-size" | "font-weight" | "shadow" | "size";

interface TokenMetadata {
    category: string;
    kind: TokenKind;
    usage: string;
}

const TOKEN_METADATA: Record<string, TokenMetadata> = {
    // Normal Surface & Text
    "--normal-page-color": {
        category: "Normal Surface & Text",
        kind: "color",
        usage: "Primary page and card background (e.g. BacklogItemCard, PlanView)"
    },
    "--normal-page-alt1-color": {
        category: "Normal Surface & Text",
        kind: "color",
        usage: "Alternate subtle surface background"
    },
    "--normal-pen-color": {
        category: "Normal Surface & Text",
        kind: "color",
        usage: "Primary body text and icons on normal surfaces"
    },
    "--normal-pen-disabled-color": {
        category: "Normal Surface & Text",
        kind: "color",
        usage: "Muted/disabled text and secondary metadata labels"
    },
    "--normal-placeholder-color": {
        category: "Normal Surface & Text",
        kind: "color",
        usage: "Input placeholder text"
    },
    "--normal-divider-color": {
        category: "Normal Surface & Text",
        kind: "color",
        usage: "Subtle row and section dividers (SimpleDivider)"
    },
    "--normal-light-border-color": {
        category: "Normal Surface & Text",
        kind: "color",
        usage: "Light borders around cards, inputs, and panels"
    },
    "--normal-active-page-color": {
        category: "Normal Surface & Text",
        kind: "color",
        usage: "Active/pressed surface highlight"
    },
    "--normal-focus-page-color": {
        category: "Normal Surface & Text",
        kind: "color",
        usage: "Focused surface/row background"
    },

    // Inverted Surface & Text
    "--inverted-page-color": {
        category: "Inverted Surface & Text",
        kind: "color",
        usage: "High-contrast inverted badge/header background (e.g. BacklogItemCard ID & estimate boxes, App header)"
    },
    "--inverted-page-alt1-color": {
        category: "Inverted Surface & Text",
        kind: "color",
        usage: "Secondary inverted surface (e.g. split-story estimate wedge)"
    },
    "--inverted-pen-color": {
        category: "Inverted Surface & Text",
        kind: "color",
        usage: "Text and icons on inverted surfaces"
    },
    "--inverted-active-page-color": {
        category: "Inverted Surface & Text",
        kind: "color",
        usage: "Active state on inverted controls"
    },
    "--inverted-focus-page-color": {
        category: "Inverted Surface & Text",
        kind: "color",
        usage: "Focus state on inverted controls"
    },

    // Components & Regions
    "--normal-component-page-color": {
        category: "Components & Regions",
        kind: "color",
        usage: "Default component container background"
    },
    "--normal-component-pen-color": {
        category: "Components & Regions",
        kind: "color",
        usage: "Text/icons inside component containers"
    },
    "--normal-component-primary-region-page-color": {
        category: "Components & Regions",
        kind: "color",
        usage: "Primary region surface (e.g. menus, pickers)"
    },
    "--normal-component-primary-region-selected-page-color": {
        category: "Components & Regions",
        kind: "color",
        usage: "Selected item background in primary region"
    },
    "--normal-component-primary-region-selected-pen-color": {
        category: "Components & Regions",
        kind: "color",
        usage: "Selected item text in primary region"
    },
    "--normal-component-primary-region-border-color": {
        category: "Components & Regions",
        kind: "color",
        usage: "Border around primary region components"
    },
    "--normal-component-secondary-region-page-color": {
        category: "Components & Regions",
        kind: "color",
        usage: "Secondary region surface (e.g. subtle header/footer bars)"
    },
    "--normal-component-secondary-region-pen-color": {
        category: "Components & Regions",
        kind: "color",
        usage: "Text in secondary region"
    },
    "--normal-component-secondary-region-border-color": {
        category: "Components & Regions",
        kind: "color",
        usage: "Border around secondary region"
    },

    // Forms & Inputs
    "--normal-form-header-page-color": {
        category: "Forms & Inputs",
        kind: "color",
        usage: "Form header bar background"
    },
    "--normal-form-page-color": {
        category: "Forms & Inputs",
        kind: "color",
        usage: "Expanded inline edit form background (BacklogItemDetailForm)"
    },
    "--normal-form-page-readonly-color": {
        category: "Forms & Inputs",
        kind: "color",
        usage: "Read-only form surface background"
    },
    "--normal-input-page-color": {
        category: "Forms & Inputs",
        kind: "color",
        usage: "Editable input field background"
    },
    "--normal-input-page-disabled-color": {
        category: "Forms & Inputs",
        kind: "color",
        usage: "Disabled input field background"
    },

    // Semantic (Links & Errors)
    "--normal-error-page-color": {
        category: "Semantic (Links & Errors)",
        kind: "color",
        usage: "Error banner / alert background"
    },
    "--normal-error-pen-color": {
        category: "Semantic (Links & Errors)",
        kind: "color",
        usage: "Text on error banners"
    },
    "--normal-link-color": {
        category: "Semantic (Links & Errors)",
        kind: "color",
        usage: "Hyperlink text color"
    },
    "--normal-link-visited-color": {
        category: "Semantic (Links & Errors)",
        kind: "color",
        usage: "Visited hyperlink text color"
    },

    // Sprint Progress
    "--sprint-progress-past-color": {
        category: "Sprint Progress",
        kind: "color",
        usage: "Elapsed days segment in sprint progress bar"
    },
    "--sprint-progress-current-color": {
        category: "Sprint Progress",
        kind: "color",
        usage: "Current day marker in sprint progress bar"
    },
    "--sprint-progress-current-gap-color": {
        category: "Sprint Progress",
        kind: "color",
        usage: "Gap border separating current day marker"
    },
    "--sprint-progress-future-color": {
        category: "Sprint Progress",
        kind: "color",
        usage: "Remaining days segment in sprint progress bar"
    },

    // Elevation / Shadows
    "--normal-hover-shadow": {
        category: "Elevation & Shadows",
        kind: "shadow",
        usage: "Hover elevation shadow color"
    },
    "--normal-hover-shadow-size": {
        category: "Elevation & Shadows",
        kind: "size",
        usage: "Hover elevation shadow blur/spread size"
    },

    // Typography
    "--x-small-font-size": {
        category: "Typography",
        kind: "font-size",
        usage: "Extra-small labels and micro-copy"
    },
    "--small-font-size": {
        category: "Typography",
        kind: "font-size",
        usage: "Secondary labels, form field labels, split captions"
    },
    "--medium-font-size": {
        category: "Typography",
        kind: "font-size",
        usage: "Default body and backlog item title text"
    },
    "--large-font-size": {
        category: "Typography",
        kind: "font-size",
        usage: "Section headers and emphasized titles"
    },
    "--xlarge-font-size": {
        category: "Typography",
        kind: "font-size",
        usage: "Page titles and primary headings"
    },
    "--primary-thin-font-weight": {
        category: "Typography",
        kind: "font-weight",
        usage: "Thin display weight"
    },
    "--primary-light-bold-font-weight": {
        category: "Typography",
        kind: "font-weight",
        usage: "Medium / light-bold emphasis"
    },
    "--primary-bold-font-weight": {
        category: "Typography",
        kind: "font-weight",
        usage: "Standard bold emphasis"
    },
    "--primary-heavy-bold-font-weight": {
        category: "Typography",
        kind: "font-weight",
        usage: "Heavy bold headers / labels"
    },
    "--primary-boldest-font-weight": {
        category: "Typography",
        kind: "font-weight",
        usage: "Strongest display emphasis"
    }
};

const CATEGORY_ORDER = [
    "Normal Surface & Text",
    "Inverted Surface & Text",
    "Components & Regions",
    "Forms & Inputs",
    "Semantic (Links & Errors)",
    "Sprint Progress",
    "Elevation & Shadows",
    "Typography",
    "Other"
];

const SURFACE_PAIRINGS = [
    {
        label: "Normal Page + Pen",
        bg: "--normal-page-color",
        fg: "--normal-pen-color"
    },
    {
        label: "Inverted Page + Pen",
        bg: "--inverted-page-color",
        fg: "--inverted-pen-color"
    },
    {
        label: "Inverted Alt1 + Inverted Pen",
        bg: "--inverted-page-alt1-color",
        fg: "--inverted-pen-color"
    },
    {
        label: "Form Header + Inverted Pen",
        bg: "--normal-form-header-page-color",
        fg: "--inverted-pen-color"
    },
    {
        label: "Form Page + Normal Pen",
        bg: "--normal-form-page-color",
        fg: "--normal-pen-color"
    },
    {
        label: "Component Page + Pen",
        bg: "--normal-component-page-color",
        fg: "--normal-component-pen-color"
    },
    {
        label: "Secondary Region + Pen",
        bg: "--normal-component-secondary-region-page-color",
        fg: "--normal-component-secondary-region-pen-color"
    },
    {
        label: "Error Page + Pen",
        bg: "--normal-error-page-color",
        fg: "--normal-error-pen-color"
    }
];

const inferMetadata = (tokenName: string): TokenMetadata => {
    if (TOKEN_METADATA[tokenName]) {
        return TOKEN_METADATA[tokenName];
    }
    if (tokenName.includes("font-size")) {
        return { category: "Typography", kind: "font-size", usage: "Font size token" };
    }
    if (tokenName.includes("font-weight")) {
        return { category: "Typography", kind: "font-weight", usage: "Font weight token" };
    }
    if (tokenName.includes("shadow")) {
        return { category: "Elevation & Shadows", kind: tokenName.includes("size") ? "size" : "shadow", usage: "Shadow token" };
    }
    return { category: "Other", kind: "color", usage: "Theme token" };
};

const ColorChip: React.FC<{ value: string }> = ({ value }) => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", fontFamily: "monospace", fontSize: "0.8rem" }}>
        <span
            style={{
                display: "inline-block",
                width: "1rem",
                height: "1rem",
                borderRadius: "2px",
                backgroundColor: value,
                border: "1px solid var(--normal-light-border-color, #888)",
                flexShrink: 0
            }}
        />
        <span>{value}</span>
    </span>
);

const LivePreview: React.FC<{ tokenName: string; kind: TokenKind }> = ({ tokenName, kind }) => {
    if (kind === "color") {
        return (
            <div
                style={{
                    width: "4.5rem",
                    height: "1.5rem",
                    borderRadius: "3px",
                    backgroundColor: `var(${tokenName})`,
                    border: "1px solid var(--normal-light-border-color, #888)"
                }}
            />
        );
    }
    if (kind === "font-size") {
        return <span style={{ fontSize: `var(${tokenName})`, lineHeight: 1.2 }}>Aa Bb 123</span>;
    }
    if (kind === "font-weight") {
        return <span style={{ fontWeight: `var(${tokenName})` as any }}>Sample Weight</span>;
    }
    if (kind === "shadow") {
        return (
            <div
                style={{
                    width: "4.5rem",
                    height: "1.5rem",
                    borderRadius: "3px",
                    backgroundColor: "var(--normal-page-color, white)",
                    boxShadow: `0 0 var(--normal-hover-shadow-size, 0.5rem) var(${tokenName})`
                }}
            />
        );
    }
    return <span style={{ fontFamily: "monospace", fontSize: "0.85rem" }}>{`var(${tokenName})`}</span>;
};

const AllTokensPage: React.FC = () => {
    const defaultThemeEntry = themeList.find((t) => t.name === "default") || themeList[0];
    const darkThemeEntry = themeList.find((t) => t.name === "dark") || themeList[1];
    const defaultTheme = defaultThemeEntry?.theme || {};
    const darkTheme = darkThemeEntry?.theme || {};

    const allTokenNames = Array.from(new Set([...Object.keys(defaultTheme), ...Object.keys(darkTheme)]));

    const grouped = new Map<string, Array<{ name: string; meta: TokenMetadata }>>();
    CATEGORY_ORDER.forEach((cat) => grouped.set(cat, []));
    allTokenNames.forEach((name) => {
        const meta = inferMetadata(name);
        const bucket = grouped.get(meta.category) || grouped.get("Other");
        bucket.push({ name, meta });
    });

    const cellStyle: React.CSSProperties = {
        padding: "0.45rem 0.65rem",
        borderBottom: "1px solid var(--normal-light-border-color, #ccc)",
        verticalAlign: "middle",
        textAlign: "left"
    };

    return (
        <div
            style={{
                padding: "1.25rem",
                backgroundColor: "var(--normal-page-color, white)",
                color: "var(--normal-pen-color, black)",
                fontFamily: "sans-serif",
                minHeight: "100vh",
                boxSizing: "border-box"
            }}
        >
            <h1 style={{ marginTop: 0, marginBottom: "0.25rem", fontSize: "var(--xlarge-font-size, 1.5rem)" }}>
                Design Tokens — All Tokens
            </h1>
            <p style={{ marginTop: 0, marginBottom: "1.5rem", color: "var(--normal-pen-disabled-color, #666)" }}>
                Use the <strong>Root attribute</strong> panel below to toggle between <strong>Default (Light)</strong> and{" "}
                <strong>Dark</strong> themes and see live previews update in place.
            </p>

            <section style={{ marginBottom: "2rem" }}>
                <h2 style={{ fontSize: "var(--large-font-size, 1.25rem)", marginBottom: "0.75rem" }}>
                    Common Surface &amp; Text Pairings (Live Active Theme)
                </h2>
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
                        gap: "0.75rem"
                    }}
                >
                    {SURFACE_PAIRINGS.map((pair) => (
                        <div
                            key={pair.label}
                            style={{
                                backgroundColor: `var(${pair.bg})`,
                                color: `var(${pair.fg})`,
                                padding: "0.75rem 1rem",
                                borderRadius: "4px",
                                border: "1px solid var(--normal-light-border-color, #888)"
                            }}
                        >
                            <div style={{ fontWeight: 700, marginBottom: "0.25rem" }}>{pair.label}</div>
                            <div style={{ fontFamily: "monospace", fontSize: "0.75rem", opacity: 0.9 }}>
                                bg: {pair.bg}
                                <br />
                                fg: {pair.fg}
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {CATEGORY_ORDER.map((category) => {
                const items = grouped.get(category) || [];
                if (items.length === 0) {
                    return null;
                }
                return (
                    <section key={category} style={{ marginBottom: "2rem" }}>
                        <h2 style={{ fontSize: "var(--large-font-size, 1.25rem)", marginBottom: "0.5rem" }}>
                            {category} ({items.length})
                        </h2>
                        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.875rem" }}>
                            <thead>
                                <tr
                                    style={{
                                        backgroundColor: "var(--normal-page-alt1-color, #eee)",
                                        color: "var(--normal-pen-color, black)"
                                    }}
                                >
                                    <th style={cellStyle}>Live Preview</th>
                                    <th style={cellStyle}>Token</th>
                                    <th style={cellStyle}>Default (Light)</th>
                                    <th style={cellStyle}>Dark</th>
                                    <th style={cellStyle}>Usage</th>
                                </tr>
                            </thead>
                            <tbody>
                                {items.map(({ name, meta }) => {
                                    const lightVal = (defaultTheme as any)[name] ?? "—";
                                    const darkVal = (darkTheme as any)[name] ?? "—";
                                    return (
                                        <tr key={name}>
                                            <td style={cellStyle}>
                                                <LivePreview tokenName={name} kind={meta.kind} />
                                            </td>
                                            <td style={{ ...cellStyle, fontFamily: "monospace", whiteSpace: "nowrap" }}>{name}</td>
                                            <td style={cellStyle}>
                                                {meta.kind === "color" ? (
                                                    <ColorChip value={lightVal} />
                                                ) : (
                                                    <span style={{ fontFamily: "monospace", fontSize: "0.8rem" }}>{lightVal}</span>
                                                )}
                                            </td>
                                            <td style={cellStyle}>
                                                {meta.kind === "color" ? (
                                                    <ColorChip value={darkVal} />
                                                ) : (
                                                    <span style={{ fontFamily: "monospace", fontSize: "0.8rem" }}>{darkVal}</span>
                                                )}
                                            </td>
                                            <td style={cellStyle}>{meta.usage}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </section>
                );
            })}
        </div>
    );
};

storiesOf("Foundations/Tokens", module).add("All Tokens", () => <AllTokensPage />);
