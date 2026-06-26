import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { PostAuthService } from 'src/app/service/post-auth.service';

@Component({
  selector: 'app-customer-dash',
  templateUrl: './customer-dash.component.html',
  styleUrls: ['./customer-dash.component.css']
})


export class CustomerDashComponent {
userName: string = "";
userType:number = 0;
customerId: any;
isLoading: boolean = true;
selectedPeriod: string = 'day';
  constructor(
    private authService: PostAuthService,
    private router: Router,
    public storeData: Store<any>
  ) {
    this.customerId = atob(atob(atob(localStorage.getItem('userId') || '{}')));
    this.userName = atob(atob(atob(localStorage.getItem('userName') || '{}')));
            const encodeduserTypeId = localStorage.getItem('userType');
            if(encodeduserTypeId){
            this.userType = Number(atob(atob(encodeduserTypeId)));
            }else{
                this.userType = 0;
            }
}

  ngOnInit(): void {

    this.isLoading = false;
  };

}
