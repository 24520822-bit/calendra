import { useId } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Contact } from "@/models/contact.model";
import {
  contactFormSchema,
  createContactFormSchema,
} from "@/schemas/contact.schema";

type FormInput = z.infer<typeof contactFormSchema>;

interface ContactDialogProps {
  title: string;
  description: string;
  submitLabel: string;
  includeNote?: boolean;
  contact?: Contact & { note?: string | null };
  pending: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (input: FormInput) => void;
}

export default function ContactDialog({
  title,
  description,
  submitLabel,
  includeNote,
  contact,
  pending,
  error,
  onClose,
  onSubmit,
}: ContactDialogProps) {
  const id = useId();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormInput>({
    resolver: zodResolver(
      contact ? contactFormSchema : createContactFormSchema,
    ),
    defaultValues: {
      name: contact?.name ?? "",
      phone: contact?.phone ?? "",
      note: contact?.note ?? "",
    },
  });

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !pending) onClose();
      }}
    >
      <DialogContent
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto bg-white p-6 sm:max-w-md"
        showCloseButton={!pending}
      >
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          <fieldset disabled={pending} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor={`${id}-name`}>Name</Label>
              <Input
                id={`${id}-name`}
                className="h-10"
                autoComplete="off"
                required
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? `${id}-name-error` : undefined}
                {...register("name")}
              />
              {errors.name && (
                <p
                  id={`${id}-name-error`}
                  role="alert"
                  className="text-xs text-rose-700"
                >
                  {errors.name.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`${id}-phone`}>Phone</Label>
              <Input
                id={`${id}-phone`}
                type="tel"
                className="h-10"
                autoComplete="off"
                required
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={
                  errors.phone ? `${id}-phone-error` : undefined
                }
                {...register("phone")}
              />
              {errors.phone && (
                <p
                  id={`${id}-phone-error`}
                  role="alert"
                  className="text-xs text-rose-700"
                >
                  {errors.phone.message}
                </p>
              )}
            </div>
            {includeNote && (
              <div className="space-y-1.5">
                <Label htmlFor={`${id}-note`}>
                  Note{" "}
                  <span className="font-normal text-slate-500">(optional)</span>
                </Label>
                <Textarea
                  id={`${id}-note`}
                  rows={3}
                  aria-invalid={Boolean(errors.note)}
                  aria-describedby={
                    errors.note ? `${id}-note-error` : undefined
                  }
                  {...register("note")}
                />
                {errors.note && (
                  <p
                    id={`${id}-note-error`}
                    role="alert"
                    className="text-xs text-rose-700"
                  >
                    {errors.note.message}
                  </p>
                )}
              </div>
            )}
          </fieldset>
          {error && (
            <p role="alert" className="text-sm text-rose-700">
              {error}
            </p>
          )}
          <DialogFooter className="-mx-6 -mb-6 px-6">
            <Button
              type="button"
              size="lg"
              variant="outline"
              disabled={pending}
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button type="submit" size="lg" disabled={pending}>
              {pending ? "Saving…" : submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
