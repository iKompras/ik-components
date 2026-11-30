import React, { useState, useMemo, useEffect } from "react";
import { Icon } from "semantic-ui-react";
import PropTypes from "prop-types";
import IkModal from "../../../IkModal";
import styles from "./styles.module.css";

const getColumnId = (col, index) => {
	return col.key || col.label || `col-${index}`;
};

const getColumnLabel = (col) => {
	if (col.twoLines) {
		return [col.line1?.label, col.line2?.label].filter(Boolean).join(" / ") || col.key;
	}
	return col.label || col.key || "Columna";
};

const PrintColumnsModal = ({
	isOpen,
	onClose,
	mode = "pdf",
	columns = [],
	defaultTitle = "",
	onConfirm,
}) => {
	const printableColumns = useMemo(() => {
		return (columns || []).filter((col) => {
			return !col.hidden && !col.multiple && !(Array.isArray(col.action) && col.action.length > 0);
		});
	}, [columns]);

	const [selectedIds, setSelectedIds] = useState([]);
	const [reportTitle, setReportTitle] = useState(defaultTitle);
	const [searchQuery, setSearchQuery] = useState("");

	useEffect(() => {
		if (isOpen) {
			setSelectedIds(
				printableColumns.map((col, idx) => {
					return getColumnId(col, idx);
				})
			);
			setReportTitle(defaultTitle || "");
			setSearchQuery("");
		}
	}, [isOpen, printableColumns, defaultTitle]);

	if (!isOpen) return null;

	const visibleColumns = printableColumns.filter((col) => {
		if (!searchQuery.trim()) return true;
		return String(getColumnLabel(col)).toLowerCase().includes(searchQuery.toLowerCase().trim());
	});

	const allSelected = printableColumns.length > 0 && selectedIds.length === printableColumns.length;

	const toggleColumn = (colId) => {
		setSelectedIds((prev) => {
			return prev.includes(colId)
				? prev.filter((id) => {
						return id !== colId;
				  })
				: [...prev, colId];
		});
	};

	const toggleAll = () => {
		if (allSelected) {
			setSelectedIds([]);
		} else {
			setSelectedIds(
				printableColumns.map((col, idx) => {
					return getColumnId(col, idx);
				})
			);
		}
	};

	const handleConfirm = () => {
		const chosenColumns = printableColumns.filter((col, idx) => {
			return selectedIds.includes(getColumnId(col, idx));
		});
		if (onConfirm) {
			onConfirm(chosenColumns, reportTitle);
		}
	};

	const isExcel = mode === "excel";

	return (
		<IkModal
			size="small"
			style={{ maxWidth: "620px" }}
			ignoreContent
			closeInside
			iconName={isExcel ? "file excel" : "print"}
			title={isExcel ? "Configurar exportación Excel" : "Configurar impresión (PDF)"}
			mode="Add"
			saveLabel={isExcel ? `Exportar (${selectedIds.length})` : `Imprimir (${selectedIds.length})`}
			cancelLabel="Cancelar"
			saveDisabled={selectedIds.length === 0}
			onClose={onClose}
			onSuccess={handleConfirm}>
			<div className={styles.wrapper}>
				<div className={styles.titleSection}>
					<label className={styles.label} htmlFor="print-report-title">
						Título del reporte
					</label>
					<input
						id="print-report-title"
						type="text"
						className={styles.titleInput}
						placeholder="Ej. Reporte de usuarios..."
						value={reportTitle}
						onChange={(e) => {
							setReportTitle(e.target.value);
						}}
					/>
				</div>

				<div className={styles.toolbar}>
					<div className={styles.toolbarLeft}>
						<span className={styles.countText}>
							Columnas seleccionadas: <strong>{selectedIds.length}</strong> de {printableColumns.length}
						</span>
						<button type="button" className={styles.toggleAllBtn} onClick={toggleAll}>
							{allSelected ? "Deseleccionar todas" : "Seleccionar todas"}
						</button>
					</div>

					{printableColumns.length > 6 && (
						<div className={styles.searchBox}>
							<Icon name="search" className={styles.searchIcon} />
							<input
								type="text"
								className={styles.searchInput}
								placeholder="Buscar columna..."
								value={searchQuery}
								onChange={(e) => {
									setSearchQuery(e.target.value);
								}}
							/>
						</div>
					)}
				</div>

				<div className={styles.columnsGrid}>
					{visibleColumns.map((col, idx) => {
						const colId = getColumnId(col, idx);
						const isChecked = selectedIds.includes(colId);
						const label = getColumnLabel(col);

						return (
							<button
								type="button"
								key={colId}
								className={`${styles.columnItem} ${isChecked ? styles.columnItemChecked : ""}`}
								onClick={() => {
									toggleColumn(colId);
								}}>
								<span className={`${styles.checkbox} ${isChecked ? styles.checkboxChecked : ""}`}>
									{isChecked && <Icon name="check" style={{ margin: 0, fontSize: "0.7em" }} />}
								</span>
								<span className={styles.columnLabel}>{label}</span>
							</button>
						);
					})}
				</div>
			</div>
		</IkModal>
	);
};

PrintColumnsModal.propTypes = {
	isOpen: PropTypes.bool,
	onClose: PropTypes.func,
	mode: PropTypes.oneOf(["pdf", "excel"]),
	columns: PropTypes.array,
	defaultTitle: PropTypes.string,
	onConfirm: PropTypes.func,
};

export default PrintColumnsModal;
