import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-item-master-update',
  templateUrl: './item-master-update.component.html',
  styleUrls: ['./item-master-update.component.css']
})
export class ItemMasterUpdateComponent implements OnInit{
  itemMasterUpdateParams!: FormGroup;
  itemImageUrl: string | ArrayBuffer | null = "/assets/images/def_item_image.jpg";
  isSubmitForm = false;
  hasImage: boolean = false;
  isLoading: boolean = true;

  constructor(
    private fb: FormBuilder,
    private authService: PostAuthService,
  ) {
    this.itemMasterUpdateParams = this.fb.group({
      itemCode: ['', [Validators.required, Validators.maxLength(60), Validators.minLength(4), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
      itemBrand: ['', [Validators.required]],
      itemCategory: ['', [Validators.required]],
      itemSubCategory: ['', [Validators.required]],
      itemUnit: ['', [Validators.required]],
      itemColor: [''],
      itemMargin: [''],
      itemMinStock: ['1', [Validators.required]],
      itemDescription: ['', [Validators.maxLength(80), Validators.pattern('[a-zA-Z0-9._/ -]+$')]],
      itemImage: [null, this.fileValidator.bind(this)],
      itemdeleteFlag: [false]
    });
  }

  fileValidator(control: FormControl): { [key: string]: any } | null {
    const file = control.value;
    if (file) {
      const allowedTypes = ['image/jpeg', 'image/png'];
      const maxSize = 5 * 1024 * 1024; // 5 MB
      if (!allowedTypes.includes(file.type)) {
        return { 'invalidFileType': true };
      }
      if (file.size > maxSize) {
        return { 'invalidFileSize': true };
      }
    }
    return null;
  }

  onFileChanged(event: any): void {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        this.itemImageUrl = reader.result;
        this.hasImage = true;
      };
      reader.readAsDataURL(file);
      this.itemMasterUpdateParams.patchValue({
        itemImage: file
      });
    }
  }

  ngOnInit(): void {
    setTimeout(() => {
      this.isLoading = false;
    }, 1000);
  }
  
  createItemMaster(): void {
    this.isSubmitForm = true;
  }

}