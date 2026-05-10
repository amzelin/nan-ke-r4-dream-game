export class CreateDreamDto {
  clientRecordId?: string;
  inputType!: "text" | "audio";
  text?: string;
  timezone?: string;
}
