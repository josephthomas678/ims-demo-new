import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AppService } from 'src/app/service/app.service';
import { ItemMasterService } from 'src/app/service/item-master.service';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-itemmasterlist',
  templateUrl: './itemmasterlist.component.html',
  styleUrls: ['./itemmasterlist.component.css']
})
export class ItemmasterlistComponent implements OnInit {

  searchUser: string = '';
  isActive: boolean = true;
  itemmasterList: any[] = [];
  organizationId: string = "";
  cols: any[] = [
    { field: 'itemasterNumber', title: 'Item Code' },
    { field: 'itemBrand', title: 'Brand' },
    { field: 'itemType', title: 'Type' },
    { field: 'itemCategory', title: 'Category' },
    { field: 'itemsubCategory', title: 'Sub Category' },
    { field: 'itemCompanyName', title: 'Company' },
    { field: 'itemStock', title: 'Stock' },
    { field: 'action', title: 'Action', sort: false, headerClass: 'justify-center' },
  ];

  constructor(
    public fb: FormBuilder,
    private service: PostAuthService,
    public appService: AppService,
    private router: Router,
    public itemasterService: ItemMasterService
  ) {
  };

  ngOnInit(): void {
    this.getItemMasterList();
  }
  capitalize(input: string): string {
    return input.charAt(0).toUpperCase() + input.slice(1);
  }
  getItemMasterList() {

    this.organizationId = atob(atob(atob(localStorage.getItem('organizationId') || '{}')));
    this.itemasterService.getItemMasterList().subscribe((rdata: any) => {
      if (rdata.status == 'Success') {
        this.itemmasterList = rdata.data.map((item: any) => {
          return {
            ...item,
            itemMasterId: item.itemMaster.itemasterId,
            itemasterNumber: this.capitalize(item.itemMaster.itemasterNumber),
            itemType: this.capitalize(item.iteminventoryTypeId.itemTypeName),
            itemBrand: item.iteminventoryBrandId ? item.iteminventoryBrandId.brandName : "",
            itemCategory: item.itemMaster.itemasterCategoryId ? item.itemMaster.itemasterCategoryId.categoryName : "",
            itemsubCategory: item.itemMaster.itemasterSubCategoryId ? item.itemMaster.itemasterSubCategoryId.subCategoryName : "",
            itemCompanyName: this.capitalize(item.itemMaster.itemasterCompany.companyName),
            itemStock: item.itembranchInventoryId.length > 0 ? item.itembranchInventoryId[0].itemInventoryStockQuantity : 0,

          };

        });
      }
    });


  }
  navigateToItemMaster(value: any) {
    this.router.navigate(['/access-module/inventory/item-master-list/item-master'], { queryParams: { param: btoa(btoa(value)) } });
  }

}