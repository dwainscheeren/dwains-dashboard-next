import { mdiClose } from '@mdi/js';
import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import type { HassEntity, HomeAssistant } from '../types/home-assistant';
import { ddLocalize } from '../utils/localize';
import { SheetDragController, animateSheetIn, findDialogPanel, shouldAnimateSheet } from '../utils/sheet-drag-controller';
import './dwains-entity-list';
import { dialogSheetStyles } from './styles/dialog-sheet-styles';
import { fireEvent } from './utils/fire-event';

export interface PickerDialogParams {
  title: string;
  value: string[];
  /** Only offer entities of these domains. */
  domains?: string[] | undefined;
  onSave: (value: string[]) => void;
}

/** What people put on their Home page, listed first. */
const LIKELY = new Set(['light', 'switch', 'cover', 'climate', 'media_player', 'lock', 'fan', 'vacuum', 'scene', 'script']);

/** Pick entities for a list on Home, from the edit mode. */
@customElement('dwains-dashboard-next-picker-dialog')
export class DwainsPickerDialog extends LitElement {
  @property({ attribute: false }) public hass!: HomeAssistant;

  @state() private _params?: PickerDialogParams;
  @state() private _value: string[] = [];

  private _sheetAnimated = false;
  private _sheetDrag = new SheetDragController(this, {
    getPanel: () => findDialogPanel(this.renderRoot?.querySelector('ha-dialog')),
    onClose: () => this.closeDialog(),
  });

  public showDialog(params: PickerDialogParams): void {
    this._params = params;
    this._value = [...params.value];
    this._sheetAnimated = false;
  }

  /** Everything picked is kept when the dialog closes; Undo in the edit mode takes it back. */
  public closeDialog(): void {
    const params = this._params;
    this._params = undefined;
    if (params && (params.value.length !== this._value.length || params.value.some((id, index) => id !== this._value[index]))) {
      params.onSave(this._value);
    }
    fireEvent(this, 'dialog-closed', { dialog: this.localName });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this._sheetDrag.attach();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._sheetDrag.detach();
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (this._sheetAnimated || !this._params || !shouldAnimateSheet()) return;
    requestAnimationFrame(() => {
      if (animateSheetIn(findDialogPanel(this.renderRoot.querySelector('ha-dialog')))) this._sheetAnimated = true;
    });
  }

  private _filter = (entity: HassEntity): boolean => {
    const domains = this._params?.domains;
    return !domains || domains.includes(entity.entity_id.split('.')[0]!);
  };

  private _priority = (entity: HassEntity): boolean => LIKELY.has(entity.entity_id.split('.')[0]!);

  protected override render() {
    if (!this._params) return nothing;
    const close = ddLocalize(this.hass, 'common.done');
    return html`
      <ha-dialog
        open
        width="medium"
        @closed=${this.closeDialog}
        @cancel=${() => this.closeDialog()}
        .heading=${this._params.title}
        .type=${''}
        flexContent
        hideActions
      >
        <ha-dialog-header slot="header">
          <div class="sheet-handle" aria-hidden="true"></div>
          <ha-icon-button slot="navigationIcon" .path=${mdiClose} .label=${close} @click=${this.closeDialog}></ha-icon-button>
          <span slot="title" class="dialog-title"><span class="dialog-title-text">${this._params.title}</span></span>
          <button slot="actionItems" class="dialog-header-link" type="button" @click=${this.closeDialog}>
            <span>${close}</span>
          </button>
        </ha-dialog-header>
        <div class="content">
          <dwains-dashboard-next-entity-list
            picker-only
            .hass=${this.hass}
            .value=${this._value}
            .entityFilter=${this._filter}
            .priority=${this._priority}
            @dd-entities-changed=${(event: CustomEvent<{ value: string[] }>) => {
              event.stopPropagation();
              this._value = event.detail.value;
            }}
          ></dwains-dashboard-next-entity-list>
        </div>
      </ha-dialog>
    `;
  }

  static override styles = [dialogSheetStyles, css`
    :host {
      --dialog-accent: var(--primary-color);
      --ha-dialog-width-md: 620px;
    }
  `];
}

declare global {
  interface HTMLElementTagNameMap {
    'dwains-dashboard-next-picker-dialog': DwainsPickerDialog;
  }
}
