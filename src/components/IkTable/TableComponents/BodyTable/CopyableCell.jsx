import React, { useState, useRef, useEffect, useLayoutEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import PropTypes from "prop-types";
import { Icon } from "semantic-ui-react";
import styles from "./styles.module.css";

const copyToClipboard = (text) => {
	if (navigator.clipboard && navigator.clipboard.writeText) {
		navigator.clipboard.writeText(text);
		return;
	}
	const textarea = document.createElement("textarea");
	textarea.value = text;
	textarea.style.position = "fixed";
	textarea.style.opacity = "0";
	document.body.appendChild(textarea);
	textarea.select();
	document.execCommand("copy");
	document.body.removeChild(textarea);
};

const CopyableCell = ({ value, children, copyLabel = "Copiar", onCopy = null }) => {
	const [copied, setCopied] = useState(false);
	const [suppressTooltip, setSuppressTooltip] = useState(false);
	const [hovered, setHovered] = useState(false);
	const [focused, setFocused] = useState(false);
	const [tooltipPos, setTooltipPos] = useState(null);
	const timeoutRef = useRef(null);
	const btnRef = useRef(null);

	useEffect(() => {
		return () => {
			if (timeoutRef.current) {
				clearTimeout(timeoutRef.current);
			}
		};
	}, []);

	const hasValue = value !== null && value !== undefined && String(value) !== "";
	const isTooltipVisible = hasValue && (copied || ((hovered || focused) && !suppressTooltip));

	const updateTooltipPosition = useCallback(() => {
		const btn = btnRef.current;
		if (!btn) return;

		const rect = btn.getBoundingClientRect();
		const table = btn.closest("table");
		const thead = table ? table.querySelector("thead") : null;
		const minTop = thead ? thead.getBoundingClientRect().bottom : 0;
		const tooltipSpaceNeeded = 38;
		const showBelow = rect.top - tooltipSpaceNeeded < Math.max(minTop, 4);

		setTooltipPos({
			left: rect.left + rect.width / 2,
			top: showBelow ? rect.bottom + 7 : rect.top - 7,
			placement: showBelow ? "bottom" : "top",
		});
	}, []);

	useLayoutEffect(() => {
		if (!isTooltipVisible) {
			setTooltipPos(null);
			return undefined;
		}

		updateTooltipPosition();
		window.addEventListener("scroll", updateTooltipPosition, true);
		window.addEventListener("resize", updateTooltipPosition);

		return () => {
			window.removeEventListener("scroll", updateTooltipPosition, true);
			window.removeEventListener("resize", updateTooltipPosition);
		};
	}, [isTooltipVisible, updateTooltipPosition]);

	const handleCopy = (e) => {
		e.stopPropagation();
		if (!hasValue) return;

		const text = String(value);
		copyToClipboard(text);
		setCopied(true);
		setSuppressTooltip(true);

		if (typeof onCopy === "function") {
			onCopy(text, e);
		}

		if (timeoutRef.current) {
			clearTimeout(timeoutRef.current);
		}
		timeoutRef.current = setTimeout(() => {
			setCopied(false);
		}, 1600);
	};

	if (!hasValue) {
		return children ?? null;
	}

	return (
		<div className={`${styles.copyCell} ${copied ? styles.copyCellCopied : ""}`} onDoubleClick={handleCopy}>
			<span className={styles.copyCellText}>{children}</span>
			<button
				ref={btnRef}
				type="button"
				className={`${styles.copyCellBtn} ${copied ? styles.copyCellBtnCopied : ""}`}
				onClick={handleCopy}
				onMouseEnter={() => {
					setHovered(true);
				}}
				onMouseLeave={() => {
					setHovered(false);
					setSuppressTooltip(false);
				}}
				onFocus={(e) => {
					try {
						setFocused(e.currentTarget.matches(":focus-visible"));
					} catch {
						setFocused(true);
					}
				}}
				onBlur={() => {
					setFocused(false);
				}}
				tabIndex={-1}
				aria-label={copied ? "¡Copiado!" : copyLabel}>
				<Icon name={copied ? "check" : "copy outline"} />
			</button>
			{isTooltipVisible &&
				tooltipPos &&
				typeof document !== "undefined" &&
				createPortal(
					<span
						role="tooltip"
						style={{
							left: `${tooltipPos.left}px`,
							top: `${tooltipPos.top}px`,
						}}
						className={`${styles.copyTooltip} ${tooltipPos.placement === "bottom" ? styles.copyTooltipBottom : styles.copyTooltipTop} ${
							copied ? styles.copyTooltipCopied : ""
						}`}>
						{copied ? "¡Copiado!" : copyLabel}
					</span>,
					document.body
				)}
		</div>
	);
};

CopyableCell.propTypes = {
	value: PropTypes.any,
	children: PropTypes.node,
	copyLabel: PropTypes.string,
	onCopy: PropTypes.func,
};

export default CopyableCell;
