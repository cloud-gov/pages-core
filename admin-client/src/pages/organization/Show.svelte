<script>
  import page from '../../lib/page';
  import { notification, router } from '../../stores';
  import {
  destroyOrganization,
    fetchOrganization, fetchSites, fetchUsers,
  } from '../../lib/api';
  import { formatDateTime } from '../../helpers/formatter';
  import {
    Accordion,
    AccordionContent,
    Await,
    GridContainer,
    LabeledItem,
    PageTitle,
    SiteCard,
    UserTableRoles,
  } from '../../components';

  $: id = $router.params.id;
  $: orgPromise = fetchOrganization(id);
  $: sitesPromise = fetchSites({ organization: id });
  $: usersPromise = fetchUsers({ organization: id });

  async function destroy() {
    if (!window.confirm('Are you sure you want to delete this organization?')) {
      return null;
    }

    try {
      await destroyOrganization(id);
      page('/organizations');
      return notification.setSuccess(
        `Organization ${id} deleted successfully!`,
      );
    } catch (error) {
      console.log('Unable to delete organization', error);
      return notification.setError('Error. Unable to delete organization.');
    }
  }
</script>

<GridContainer>
  <Await on={orgPromise} let:response={org}>
    <PageTitle>{org.name}</PageTitle>
    <div class="grid-row">
      <div class="tablet:grid-col-fill padding-bottom-1">
        <LabeledItem label="id" value={org.id} />
        <LabeledItem label="agency" value={org.agency} />
        <LabeledItem label="self authorized">
          <span class="usa-tag {org.isSelfAuthorized ? 'bg-mint' : 'bg-gray-30'}">
            {org.isSelfAuthorized ? 'Self-Authorized' : 'N/A'}
          </span>
        </LabeledItem>
        <LabeledItem label="sandbox">
          <span class="usa-tag {org.isSandbox ? 'bg-mint' : 'bg-gray-30'}">
            {org.isSandbox ? 'Sandbox' : 'Regular'}
          </span>
        </LabeledItem>
        <LabeledItem label="status">
          <span class="usa-tag {org.isActive ? 'bg-mint' : 'bg-gray-30'}">
            {org.isActive ? 'Active' : 'Inactive'}
          </span>
        </LabeledItem>

      </div>
      <div class="tablet:grid-col-auto padding-bottom-1">
        <LabeledItem label="created at" value={formatDateTime(org.createdAt)} />
        <LabeledItem label="updated at" value={formatDateTime(org.updatedAt)} />
        <div class="clearfix padding-bottom-1">
          <a class="usa-button float-right" href="/organizations/{org.id}/edit">Edit</a>
        </div>
        <Await on={sitesPromise} let:response={orgSites}>
          {#if orgSites.data.length === 0}
            <button
              class="usa-button usa-button--secondary float-right"
              disabled={false}
              on:click={destroy}>
              Delete
            </button>
          {/if}
        </Await>
      </div>
    </div>

    <Accordion multiselect bordered>
      <AccordionContent title="Sites" expanded={true}>
        <Await on={sitesPromise} let:response={orgSites}>
        {#each orgSites.data as site, index}
          <SiteCard {site} {index} />
        {/each}
        </Await>
      </AccordionContent>
    </Accordion>

    <Accordion multiselect bordered>
      <AccordionContent title="Users" expanded={true}>
        <Await on={usersPromise} let:response={users}>
          <UserTableRoles users={users.data} orgId={id} />
        </Await>
      </AccordionContent>
    </Accordion>
  </Await>
</GridContainer>
