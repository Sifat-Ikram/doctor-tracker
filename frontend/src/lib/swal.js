// SweetAlert2 helpers. The library is loaded on demand so it never runs on the server.

async function getSwal() {
  const mod = await import("sweetalert2");
  return mod.default;
}

const DIALOG = {
  buttonsStyling: false,
  heightAuto: false,
  reverseButtons: true,
  customClass: {
    popup: "dt-swal",
    title: "dt-swal-title",
    htmlContainer: "dt-swal-text",
    actions: "dt-swal-actions",
    confirmButton: "dt-swal-confirm",
    cancelButton: "dt-swal-cancel",
  },
};

export async function notifySuccess(title) {
  const Swal = await getSwal();
  return Swal.fire({
    toast: true,
    position: "top-end",
    icon: "success",
    title,
    showConfirmButton: false,
    timer: 2600,
    timerProgressBar: true,
    customClass: {
      popup: "dt-swal-toast",
      title: "dt-swal-toast-title",
      timerProgressBar: "dt-swal-toast-progress",
    },
  });
}

export async function notifyError(title, text = "") {
  const Swal = await getSwal();
  return Swal.fire({
    icon: "error",
    title,
    text,
    confirmButtonText: "OK",
    ...DIALOG,
  });
}

export async function confirmDelete({
  title = "Delete item?",
  text = "",
  confirmButtonText = "Delete",
  cancelButtonText = "Cancel",
}) {
  const Swal = await getSwal();
  const result = await Swal.fire({
    icon: "warning",
    title,
    text,
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText,
    focusCancel: true,
    ...DIALOG,
    customClass: {
      ...DIALOG.customClass,
      confirmButton: "dt-swal-confirm dt-swal-confirm-danger",
    },
  });
  return result.isConfirmed;
}
