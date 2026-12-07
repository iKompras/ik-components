import React, { useState, useRef, useEffect } from "react";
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
	const timeoutRef = useRef(null);

	useEffect(() => {
		return () => {
			if (timeoutRef.current) {
				clearTimeout(timeoutRef.current);
			}
		};
	}, []);

	const hasValue = value !== null && value !== undefined && String(value) !== "";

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
				type="button"
				className={`${styles.copyCellBtn} ${copied ? styles.copyCellBtnCopied : ""}`}
				onClick={handleCopy}
				onMouseLeave={() => {
					setSuppressTooltip(false);
				}}
				tabIndex={-1}
				aria-label={copied ? "¡Copiado!" : copyLabel}>
				<Icon name={copied ? "check" : "copy outline"} />
				<span
					role="tooltip"
					className={`${styles.copyTooltip} ${copied ? styles.copyTooltipCopied : ""} ${
						!copied && suppressTooltip ? styles.copyTooltipSuppressed : ""
					}`}>
					{copied ? "¡Copiado!" : copyLabel}
				</span>
			</button>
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
