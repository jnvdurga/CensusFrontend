import jsPDF from "jspdf";
import html2canvas from "html2canvas";

// Debounce utility function
const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// ✅ Separate function
export const downloadChartAsPDF = debounce((chartRef, filename) => {
  const chart = chartRef.current;
  if (!chart) return;

  if ("requestIdleCallback" in window) {
    requestIdleCallback(
      () => {
        const clone = chart.cloneNode(true);
        clone.style.position = "absolute";
        clone.style.left = "-9999px";
        clone.style.overflow = "visible";
        document.body.appendChild(clone);

        html2canvas(clone, { scale: 2, useCORS: true, backgroundColor: "#fff" })
          .then((canvas) => {
            const pdf = new jsPDF("landscape", "mm", "a4");
            const imgData = canvas.toDataURL("image/png");
            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();
            const imgProps = pdf.getImageProperties(imgData);
            const ratio = imgProps.width / imgProps.height;

            let width = pageWidth;
            let height = width / ratio;
            if (height > pageHeight) {
              height = pageHeight;
              width = height * ratio;
            }

            pdf.addImage(
              imgData,
              "PNG",
              (pageWidth - width) / 2,
              (pageHeight - height) / 2,
              width,
              height
            );
            pdf.save(filename);
            document.body.removeChild(clone);
          })
          .catch(() => document.body.removeChild(clone));
      },
      { timeout: 1000 }
    );
  }
}, 1000);
