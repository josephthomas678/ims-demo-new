import { Directive, HostListener, ElementRef } from '@angular/core';
import { NgModel } from '@angular/forms';

@Directive({
  selector: '[appTrimInput]'
})
export class TrimInputDirective {

  constructor(private el: ElementRef, private model: NgModel) {}

  // Listen for the change in the input field and apply trimming
  @HostListener('ngModelChange', ['$event'])
  onModelChange(value: string) {
    if (value) {
      const trimmedValue = value.trim();  // Trim the value when model changes
      this.model.control.setValue(trimmedValue);  // Set the trimmed value back to ngModel
      this.el.nativeElement.value = trimmedValue;  // Update the input field itself
    }
  }
  
  // Listen for keyup event to handle trimming when user types
  @HostListener('input', ['$event'])
  onInput(event: any) {
    const value = event.target.value;
    if (value) {
      const trimmedValue = value.trim();  // Trim the value during input
      this.el.nativeElement.value = trimmedValue;  // Update the input field with trimmed value
      this.model.control.setValue(trimmedValue);  // Update the model with the trimmed value
    }
  }
}
