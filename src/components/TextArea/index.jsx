import React, { useState, forwardRef } from "react";
import PropTypes from "prop-types";
import TextareaAutosize from "react-textarea-autosize";
import { Icon, Popup } from "semantic-ui-react";
import { defaultTo } from "lodash";
import styles from "./styles.module.css";

const TextAreaInput = forwardRef(
	(
		{
			value,
			name,
			id,
			fieldIndex,
			label,
			labelClassName = "",
			info,
			infoLabel,
			hint,
			tooltip,
			hintWide = false,
			popupPosition = "top center",
			onChange,
			onClear,
			disabled = false,
			readOnly = false,
			watch = false,
			isWatch = false,
			mode,
			modalOption,
			error,
			isPassword = false,
			minRows = 2,
			maxRows,
			required = false,
			showRequired = false,
			placeholder = "Escribe aquí...",
			showCount = false,
			maxLength,
			hideClear = false,
			rounded = false,
			size = "medium",
			resize = "vertical",
			className = "",
			style,
		},
		ref
	) => {
		const [show, setShow] = useState(false);

		const isBlocked = Boolean(
			disabled || watch || isWatch || readOnly || mode === "Watch" || mode === "watch" || modalOption === "Watch" || modalOption === "watch"
		);

		const rawValue = defaultTo(value, "");
		const strValue = String(rawValue);
		const maskedView = Boolean(isPassword && !show && isBlocked && strValue);
		const displayValue = maskedView ? strValue.replace(/[^\n]/g, "•") : rawValue;
		const maskStyle = isPassword && !show && !maskedView ? { WebkitTextSecurity: "disc" } : undefined;

		const isRequired = Boolean(required || showRequired);
		const infoText = infoLabel || hint || info || tooltip;
		const hasError = Boolean(error && (typeof error === "object" ? error.content : error));
		const errorText = typeof error === "object" && error !== null ? error.content : typeof error === "string" ? error : null;

		const charLength = strValue.length;
		const isAtLimit = Boolean(maxLength && charLength >= maxLength);
		const isNearLimit = Boolean(maxLength && !isAtLimit && charLength >= Math.floor(maxLength * 0.9));

		const sizeClass = styles[`size_${size}`] || styles.size_medium;

		const handleChange = (e) => {
			if (isBlocked) return;
			const nextVal = e.target.value;
			if (onChange) {
				const data = { name, value: nextVal };
				if (fieldIndex !== undefined) data.fieldIndex = fieldIndex;
				if (id !== undefined) data.id = id;
				onChange(e, data);
			}
		};

		const handleClear = (e) => {
			e.stopPropagation();
			if (isBlocked) return;
			if (onChange) {
				const data = { name, value: "" };
				if (fieldIndex !== undefined) data.fieldIndex = fieldIndex;
				if (id !== undefined) data.id = id;
				onChange({ ...e, target: data }, data);
			}
			if (onClear) {
				onClear();
			}
		};

		return (
			<div className={`${styles.wrapper} ${sizeClass}`.trim()} style={style}>
				{(label || (showCount && maxLength) || isPassword) && (
					<div className={styles.labelRow}>
						{label ? (
							<span className={`${styles.labelRoot} ${labelClassName}`.trim()}>
								<span className={styles.labelText}>{label}</span>
								{isRequired ? <span className={styles.required}> *</span> : null}
								{infoText ? (
									<Popup
										wide={hintWide ? "very" : true}
										hoverable={hintWide}
										position={popupPosition}
										content={infoText}
										trigger={<Icon name="info circle" className={styles.infoIcon} />}
									/>
								) : null}
							</span>
						) : (
							<span />
						)}

						<div className={styles.labelActions}>
							{isPassword && (
								<button
									type="button"
									className={styles.eyeBtn}
									title={show ? "Ocultar texto" : "Mostrar texto"}
									aria-label={show ? "Ocultar texto" : "Mostrar texto"}
									onClick={() => {
										setShow((prev) => {
											return !prev;
										});
									}}>
									<Icon name={show ? "eye slash" : "eye"} />
								</button>
							)}
							{showCount && (
								<span
									className={[styles.charCount, isAtLimit ? styles.charCountLimit : isNearLimit ? styles.charCountWarn : ""]
										.filter(Boolean)
										.join(" ")}>
									{maxLength ? `${charLength}/${maxLength}` : charLength}
								</span>
							)}
						</div>
					</div>
				)}

				<div className={styles.inputWrapper}>
					<TextareaAutosize
						ref={ref}
						id={id}
						minRows={minRows}
						maxRows={maxRows}
						maxLength={maxLength}
						name={name}
						className={[
							styles.textarea,
							rounded ? styles.textareaRounded : "",
							hasError ? styles.textareaError : "",
							isBlocked ? styles.textareaBlocked : "",
							className,
						]
							.filter(Boolean)
							.join(" ")}
						value={displayValue}
						onChange={handleChange}
						disabled={isBlocked}
						readOnly={Boolean(readOnly || watch || isWatch || mode === "Watch" || mode === "watch")}
						placeholder={placeholder}
						style={{ resize, ...maskStyle }}
					/>

					{!hideClear && Boolean(strValue) && !isBlocked && (
						<button type="button" className={styles.clearBtn} onClick={handleClear} tabIndex={-1} title="Limpiar" aria-label="Limpiar">
							<Icon name="cancel" />
						</button>
					)}
				</div>

				{errorText ? (
					<span className={styles.errorContent}>
						<Icon name="exclamation circle" className={styles.errorIcon} />
						<span>{errorText}</span>
					</span>
				) : null}
			</div>
		);
	}
);

TextAreaInput.propTypes = {
	value: PropTypes.string,
	name: PropTypes.string,
	id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
	fieldIndex: PropTypes.number,
	label: PropTypes.oneOfType([PropTypes.string, PropTypes.node]),
	labelClassName: PropTypes.string,
	info: PropTypes.oneOfType([PropTypes.string, PropTypes.node]),
	infoLabel: PropTypes.oneOfType([PropTypes.string, PropTypes.node]),
	hint: PropTypes.oneOfType([PropTypes.string, PropTypes.node]),
	tooltip: PropTypes.oneOfType([PropTypes.string, PropTypes.node]),
	hintWide: PropTypes.bool,
	popupPosition: PropTypes.string,
	onChange: PropTypes.func,
	onClear: PropTypes.func,
	disabled: PropTypes.bool,
	readOnly: PropTypes.bool,
	watch: PropTypes.bool,
	isWatch: PropTypes.bool,
	mode: PropTypes.string,
	modalOption: PropTypes.string,
	error: PropTypes.oneOfType([PropTypes.bool, PropTypes.string, PropTypes.object]),
	isPassword: PropTypes.bool,
	required: PropTypes.bool,
	showRequired: PropTypes.bool,
	minRows: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
	maxRows: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
	placeholder: PropTypes.string,
	showCount: PropTypes.bool,
	maxLength: PropTypes.number,
	hideClear: PropTypes.bool,
	rounded: PropTypes.bool,
	size: PropTypes.oneOf(["small", "medium", "large"]),
	resize: PropTypes.oneOf(["vertical", "none", "both", "horizontal"]),
	className: PropTypes.string,
	style: PropTypes.object,
};

export default TextAreaInput;
