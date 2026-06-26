import { Component, OnInit } from '@angular/core';
import { FormBuilder, } from '@angular/forms';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-item-settings',
  templateUrl: './item-settings.component.html',
  styleUrls: ['./item-settings.component.css']
})

export class ItemSettingsComponent implements OnInit {

  selectedTab = 'item';
  isShowTaskMenu = false;
  searchTask = '';
  compList: any[] = [];

  constructor(
    public fb: FormBuilder,
    public service: PostAuthService) { }

  ngOnInit() {
    this.getAllCompanyList();
  }

  tabChanged(type: any = null) {
    this.selectedTab = type;
    this.isShowTaskMenu = false;
  }

  getAllCompanyList() {
    this.service.getCompanyList().subscribe((rData: any) => {
      if (rData.status == 'Success') {
        this.compList = rData.data;
      }
    });
  }
}
