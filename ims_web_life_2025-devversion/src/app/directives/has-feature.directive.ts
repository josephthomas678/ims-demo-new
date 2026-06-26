import { Directive, Input, TemplateRef, ViewContainerRef, OnChanges, SimpleChanges } from '@angular/core';
import { AuthService } from '../service/auth.service';

@Directive({
  selector: '[appHasPermission]'
})
export class HasPermissionDirective implements OnChanges {
  @Input('appHasPermission') permission!: { featureId: number; action: 'featureAddFlag' | 'featureEditFlag' | 'featureViewFlag' | 'featureRemoveFlag' | 'featureExportFlag' | 'featureApproveFlag'  };

  constructor(
    private authService: AuthService,
    private templateRef: TemplateRef<any>,
    private viewContainer: ViewContainerRef
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['permission']) {
      this.updateView();
    }
  }

  private updateView() {
    const userLoginLevel = this.authService.getUserLoginLevel(); // Assuming this function exists

    if (userLoginLevel === 1 || userLoginLevel === 2 || (this.permission && this.authService.hasPermission(this.permission.featureId, this.permission.action))) {
      this.viewContainer.createEmbeddedView(this.templateRef);
    } else {
      this.viewContainer.clear();
    }
  }
}