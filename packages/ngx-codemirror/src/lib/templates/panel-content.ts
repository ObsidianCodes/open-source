import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Between header and footer of an `<ngx-code-mirror-panel>`. */
@Component({
  selector: 'ngx-code-mirror-panel-content',
  template: '<ng-content />',
  styles: ':host { display: block; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NgxCodeMirrorPanelContent {}
