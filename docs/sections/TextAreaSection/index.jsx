import React, { useState } from "react";
import { Icon } from "semantic-ui-react";
import { TextArea } from "../../../src/index.js";
import SectionHeader from "../../components/SectionHeader";
import CodeBlock from "../../components/CodeBlock";
import PropsTable from "../../components/PropsTable";
import { COMPONENT_PROPS, CODE_SNIPPETS } from "../../staticData";
import styles from "./styles.module.css";

const TextAreaSection = () => {
	const [value, setValue] = useState("");
	const [isPassword, setIsPassword] = useState(false);
	const [rounded, setRounded] = useState(false);
	const [disabled, setDisabled] = useState(false);
	const [error, setError] = useState(false);
	const [size, setSize] = useState("medium");

	return (
		<div className={styles.container}>
			<SectionHeader
				category="Componentes"
				title="TextArea"
				description="Entrada de texto multilínea modernizada con auto-resize, tamaños (small/medium/large), tooltip informativo, botón para limpiar, contador de caracteres con alerta de límite, soporte Watch/ReadOnly y máscara de tokens/contraseñas."
			/>

			<div className={styles.section}>
				<h3 className={styles.title}>
					<Icon name="sliders horizontal" /> Playground Interactivo
				</h3>
				<div className={styles.playgroundCard}>
					<div className={styles.modeOption} style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" }}>
						<label className={styles.checkboxLabel}>
							<input
								type="checkbox"
								checked={isPassword}
								onChange={(e) => {
									return setIsPassword(e.target.checked);
								}}
								className={styles.checkbox}
							/>
							Modo Token/Contraseña
						</label>
						<label className={styles.checkboxLabel}>
							<input
								type="checkbox"
								checked={rounded}
								onChange={(e) => {
									return setRounded(e.target.checked);
								}}
								className={styles.checkbox}
							/>
							Rounded
						</label>
						<label className={styles.checkboxLabel}>
							<input
								type="checkbox"
								checked={disabled}
								onChange={(e) => {
									return setDisabled(e.target.checked);
								}}
								className={styles.checkbox}
							/>
							Disabled / Watch
						</label>
						<label className={styles.checkboxLabel}>
							<input
								type="checkbox"
								checked={error}
								onChange={(e) => {
									return setError(e.target.checked);
								}}
								className={styles.checkbox}
							/>
							Error
						</label>
						<div style={{ display: "inline-flex", gap: "0.35rem", marginLeft: "auto" }}>
							{["small", "medium", "large"].map((s) => {
								return (
									<button
										type="button"
										key={s}
										onClick={() => {
											setSize(s);
										}}
										style={{
											padding: "0.3rem 0.65rem",
											borderRadius: "0.4rem",
											border: "1px solid #cbd5e1",
											background: size === s ? "#3b82f6" : "#ffffff",
											color: size === s ? "#ffffff" : "#334155",
											fontWeight: 600,
											fontSize: "0.8rem",
											cursor: "pointer",
										}}>
										{s}
									</button>
								);
							})}
						</div>
					</div>

					<TextArea
						label="Mensaje o Prompt"
						info="Soporta crecimiento automático, límite de caracteres y modo contraseña."
						placeholder="Escribe varias líneas para ver cómo crece automáticamente..."
						value={value}
						onChange={(e, { value: nextVal }) => {
							return setValue(nextVal);
						}}
						required
						showCount
						maxLength={200}
						isPassword={isPassword}
						rounded={rounded}
						disabled={disabled}
						size={size}
						error={error ? "Este campo es requerido" : false}
						minRows={2}
					/>
				</div>
			</div>

			<CodeBlock code={CODE_SNIPPETS.textArea} />
			<PropsTable propsList={COMPONENT_PROPS.textArea} />
		</div>
	);
};

export default TextAreaSection;
