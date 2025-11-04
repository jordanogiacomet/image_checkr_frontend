"use client";

import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import {
  uploadSpreadsheet,
  verifySpreadsheet,
  type UploadResponse,
  type VerifyResponse,
} from "@/lib/api";

type FormValues = {
  spreadsheet: FileList | null;
};

export default function Home() {
  const form = useForm<FormValues>({
    defaultValues: {
      spreadsheet: null,
    },
  });
  const latestUploadRequest = useRef(0);

  const selectedFileList = form.watch("spreadsheet");
  const selectedFile =
    selectedFileList && selectedFileList.length > 0
      ? selectedFileList.item(0)
      : null;
  const selectedFileName = selectedFile?.name ?? "Nenhum arquivo selecionado";

  const [isUploading, setIsUploading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [uploadInfo, setUploadInfo] = useState<UploadResponse | null>(null);
  const [verifyInfo, setVerifyInfo] = useState<VerifyResponse | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const uploadSelectedFile = async (file: File) => {
    const requestId = latestUploadRequest.current + 1;
    latestUploadRequest.current = requestId;

    setIsUploading(true);
    setApiError(null);
    setVerifyInfo(null);
    setUploadInfo(null);

    try {
      const result = await uploadSpreadsheet(file);
      if (latestUploadRequest.current !== requestId) {
        return;
      }
      setUploadInfo(result);
    } catch (error) {
      console.error(error);
      if (latestUploadRequest.current !== requestId) {
        return;
      }
      setUploadInfo(null);
      setApiError(
        error instanceof Error
          ? error.message
          : "Não foi possível enviar o arquivo. Tente novamente."
      );
    } finally {
      if (latestUploadRequest.current === requestId) {
        setIsUploading(false);
      }
    }
  };

  const onSubmit = async (values: FormValues) => {
    const files = values.spreadsheet;

    if (!files || files.length === 0) {
      form.setError("spreadsheet", {
        type: "required",
        message: "Selecione o arquivo exportado do Memento DB antes de continuar.",
      });
      return;
    }

    if (!uploadInfo) {
      setApiError(
        "Envie o arquivo primeiro para que possamos verificar as imagens."
      );
      return;
    }

    if (isUploading) {
      setApiError("Aguarde o envio do arquivo terminar antes de verificar.");
      return;
    }

    try {
      setIsVerifying(true);
      setApiError(null);
      setVerifyInfo(null);

      const verification = await verifySpreadsheet(uploadInfo.hash);
      setVerifyInfo(verification);
    } catch (error) {
      console.error(error);
      setApiError(
        error instanceof Error
          ? error.message
          : "Ocorreu um erro inesperado. Tente novamente."
      );
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-sky-800 via-sky-700 to-sky-900 px-4 py-16 font-sans text-slate-100">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_15%_20%,rgba(255,255,255,0.25),transparent_55%),radial-gradient(circle_at_85%_30%,rgba(147,197,253,0.3),transparent_50%),radial-gradient(circle_at_20%_85%,rgba(59,130,246,0.35),transparent_45%)]" />
      <section className="w-full max-w-lg rounded-3xl border border-white/40 bg-white/95 p-10 shadow-2xl shadow-sky-900/40 backdrop-blur-xl transition-shadow dark:border-slate-800/60 dark:bg-slate-950/85 dark:shadow-sky-950/60">
        <Form {...form}>
          <form
            className="space-y-8"
            onSubmit={form.handleSubmit(onSubmit)}
            noValidate
          >
            <header className="space-y-3 text-center text-slate-800 sm:text-left">
              <span className="text-xxs font-semibold uppercase tracking-[0.35em] text-sky-600 dark:text-sky-300">
                Apollo Gestão
              </span>
              <h1 className="text-3xl font-semibold text-sky-950 dark:text-sky-100">
                Importe sua planilha
              </h1>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Faça upload da planilha exportada do Memento DB para iniciarmos
                a verificação das imagens vinculadas aos registros.
              </p>
            </header>
            <FormField
              control={form.control}
              name="spreadsheet"
              render={({ field: { onChange, onBlur, name, ref } }) => (
                <FormItem className="space-y-3">
                  <FormLabel className="text-sm font-medium text-slate-700 dark:text-sky-100">
                    Planilha
                  </FormLabel>
                  <div className="group relative">
                    <FormControl>
                      <input
                        type="file"
                        name={name}
                        ref={ref}
                        onBlur={onBlur}
                        accept=".xlsx,.xls,.csv"
                        className="absolute inset-0 z-20 h-11 w-full cursor-pointer opacity-0"
                        onChange={(event) => {
                          const files = event.target.files;
                          const nextValue =
                            files && files.length > 0 ? files : null;
                          onChange(nextValue);
                          if (files && files.length > 0) {
                            form.clearErrors("spreadsheet");
                            const fileToUpload = files[0];
                            void uploadSelectedFile(fileToUpload);
                          } else {
                            setUploadInfo(null);
                            setVerifyInfo(null);
                            setApiError(null);
                          }
                        }}
                      />
                    </FormControl>
                    <div className="flex h-11 w-full items-center gap-3 rounded-lg border border-sky-200/70 bg-white/90 px-3 text-sm text-slate-600 shadow-sm transition-all duration-200 group-hover:border-sky-300 group-hover:shadow-md group-focus-within:border-sky-500 group-focus-within:ring-2 group-focus-within:ring-sky-400/40 dark:border-sky-900/50 dark:bg-slate-950/70 dark:text-slate-200 dark:group-hover:border-sky-800 dark:group-hover:shadow-sky-950/40 dark:group-focus-within:border-sky-600 dark:group-focus-within:ring-sky-500/40">
                      <span className="flex shrink-0 items-center rounded-md bg-gradient-to-r from-sky-500 via-sky-400 to-sky-500 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-white shadow-sm transition-colors duration-200 group-hover:from-sky-400 group-hover:to-sky-500 dark:from-sky-500 dark:via-sky-400 dark:to-sky-500">
                        Escolher arquivo
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm text-slate-500 dark:text-slate-300">
                        {selectedFileName}
                      </span>
                    </div>
                  </div>
                  <FormDescription className="text-sm text-slate-500 dark:text-slate-300">
                    Para inserir uma planilha, selecione aqui o arquivo nos
                    formatos .xlsx, .xls ou .csv.
                  </FormDescription>
                  {isUploading && (
                    <p className="flex items-center gap-2 text-sm text-sky-600 dark:text-sky-200">
                      <span className="inline-flex size-2 animate-pulse rounded-full bg-sky-500"></span>
                      Enviando arquivo para o ImageCheckr...
                    </p>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button
              type="submit"
              className="cursor-pointer h-11 w-full rounded-xl bg-gradient-to-r from-sky-600 via-sky-500 to-sky-600 text-base font-semibold text-white shadow-lg shadow-sky-500/40 transition-transform duration-200 hover:-translate-y-0.5 hover:from-sky-500 hover:to-sky-500 focus-visible:ring-sky-200/60 dark:shadow-sky-900/60 disabled:translate-y-0 disabled:opacity-70"
              disabled={!uploadInfo || isVerifying || isUploading}
            >
              {isVerifying ? "Verificando..." : "Enviar para verificação"}
            </Button>

            {isVerifying && (
              <div className="flex items-center justify-center gap-3 rounded-2xl border border-sky-100/70 bg-white/80 p-4 text-sm text-slate-600 shadow-inner dark:border-sky-900/60 dark:bg-slate-950/60 dark:text-slate-200">
                <span className="relative flex size-5">
                  <span className="absolute inline-flex size-5 animate-ping rounded-full bg-sky-400/60"></span>
                  <span className="relative inline-flex size-5 rounded-full bg-sky-500"></span>
                </span>
                Verificando imagens com o ImageCheckr...
              </div>
            )}

            {apiError && (
              <div
                role="alert"
                className="rounded-2xl border border-red-200/60 bg-red-50/90 p-5 text-sm text-red-700 shadow-inner dark:border-red-500/40 dark:bg-red-950/40 dark:text-red-100"
              >
                {apiError}
              </div>
            )}

            {uploadInfo && (
              <section
                aria-live="polite"
                className="rounded-2xl border border-sky-100/70 bg-sky-50/70 p-6 text-sm text-slate-700 shadow-inner dark:border-sky-900/60 dark:bg-slate-950/60 dark:text-slate-200"
              >
                <h2 className="text-base font-semibold text-sky-900 dark:text-sky-100">
                  Upload concluído
                </h2>
                <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div>
                    <dt className="text-xs uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
                      Hash
                    </dt>
                    <dd className="mt-1 select-all break-all font-medium text-slate-700 dark:text-slate-200">
                      {uploadInfo.hash}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
                      Extensão
                    </dt>
                    <dd className="mt-1 font-medium uppercase text-slate-700 dark:text-slate-200">
                      {uploadInfo.ext.replace(".", "")}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
                      Local armazenado
                    </dt>
                    <dd className="mt-1 select-all break-all text-slate-600 dark:text-slate-300">
                      {uploadInfo.stored_path}
                    </dd>
                  </div>
                </dl>
              </section>
            )}

            {verifyInfo && (
              <section
                aria-live="polite"
                className="rounded-2xl border border-emerald-200/70 bg-emerald-50/70 p-6 text-sm text-emerald-900 shadow-inner dark:border-emerald-500/50 dark:bg-emerald-950/50 dark:text-emerald-100"
              >
                <h2 className="text-base font-semibold">Verificação concluída</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-white/80 p-4 text-center shadow dark:bg-slate-950/40">
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
                      Total URLs
                    </p>
                    <p className="mt-2 text-2xl font-semibold text-slate-800 dark:text-slate-100">
                      {verifyInfo.image_check_total_urls.toLocaleString("pt-BR")}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/80 p-4 text-center shadow dark:bg-slate-950/40">
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
                      Quebradas
                    </p>
                    <p className="mt-2 text-2xl font-semibold text-rose-600 dark:text-rose-300">
                      {verifyInfo.image_check_broken_count.toLocaleString("pt-BR")}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/80 p-4 text-center shadow dark:bg-slate-950/40">
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
                      Hash
                    </p>
                    <p className="mt-2 text-base font-semibold text-slate-700 dark:text-slate-200">
                      {verifyInfo.hash.slice(0, 8)}…
                    </p>
                  </div>
                </div>
                <div className="mt-5 space-y-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
                    Arquivo de origem
                  </p>
                  <p className="select-all break-all text-sm text-slate-700 dark:text-slate-200">
                    {verifyInfo.input_file}
                  </p>
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
                    Relatório gerado
                  </p>
                  <p className="select-all break-all text-sm text-slate-700 dark:text-slate-200">
                    {verifyInfo.image_check_report}
                  </p>
                </div>
              </section>
            )}
          </form>
        </Form>
      </section>
    </main>
  );
}
