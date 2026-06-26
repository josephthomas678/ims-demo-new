import { Component, Input, NgModule, Output,EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-item-master-new-list-filter',
  templateUrl: './item-master-new-list-filter.component.html',
  styleUrls: ['./item-master-new-list-filter.component.css']
})
export class ItemMasterNewListFilterComponent {
  showFilter:boolean=false;
  @Input() companyList: any = {};
  @Input() branchList: any = {};
  @Input() brandList: any = {};
  @Input() lockedList: any = {};
  @Input() userRoleLevel: any = {};
  @Output() handleFilterItemMaster = new EventEmitter<any>();

  itemmasterFilterParams={
    'companyId':'',
    'brandId':'',
    'typeId':'',
    'unitId':'',
    'partNumber':'',
    'branchId':'',
    'searchItemName':'',
    'isWildcardSearch':false,
    'searchItem':'',
    'codeId':'0',
    'reset':false
  }

  constructor(private router: Router, private authService: PostAuthService){
    
  }



  onBrandSelectionChange($event: any) {
    this.itemmasterFilterParams.brandId = $event?$event:'0';
  }

  onCustomFieldValueChange(attributeId: any, value: any, index: number) {
    if (this.lockedList[index].attributeName == "Brand") {
      this.itemmasterFilterParams.brandId = value ? value : 0;
    } else if (this.lockedList[index].attributeName == "Item Type") {
      this.itemmasterFilterParams.typeId = value ? value : 0;
    } else if (this.lockedList[index].attributeName == "Unit") {
      this.itemmasterFilterParams.unitId = value ? value : 0;
    } else {
      this.itemmasterFilterParams.codeId = value ? value : 0;
    }
  }

  getAllSpareList(){
    this.handleFilterItemMaster.emit(this.itemmasterFilterParams);
    this.showFilter=false;
  }

  reset_search(){
    this.itemmasterFilterParams={
      'companyId':'',
      'brandId':'',
      'typeId':'',
      'unitId':'',
      'partNumber':'',
      'branchId':'',
      'searchItemName':'',
      'isWildcardSearch':false,
      'searchItem':'',
      'codeId':'',
      'reset':true
    }
    this.getAllSpareList()
  }


}